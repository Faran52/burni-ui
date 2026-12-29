import {
  ariaAttr,
  cx,
  dateInputStyles as styles,
  field,
  passthrough,
  type PassthroughProps,
  reset,
} from '@burni-ui/design';
import { useDateDraft } from '@hooks/useDateDraft.ts';
import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import {
  type DateValue,
  getLocalTimeZone,
  toCalendarDate,
  today,
} from '@internationalized/date';
import { machinePart } from '@utils/propsUtils.ts';
import * as dateInput from '@zag-js/date-input';
import { mergeProps, normalizeProps } from '@zag-js/react';
import { noop, omit } from 'es-toolkit';
import { type FC, useId } from 'react';

import { useInDisabledFieldset } from '../fieldset/Fieldset.tsx';

export interface DateInputProps extends PassthroughProps {
  // Controlled. Null is no date, and what a date with an empty segment reports.
  readonly value: DateValue | null;
  readonly onValueChange: (value: DateValue | null) => void;
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  readonly size?: 'sm' | 'md' | undefined;
  // A date outside these is kept and drawn as wrong, never moved.
  readonly min?: DateValue | undefined;
  readonly max?: DateValue | undefined;
  // Orders and names the segments.
  readonly locale?: string | undefined;
  // A control with no name posts nothing, which is why these are not optional extras.
  readonly name?: string | undefined;
  readonly form?: string | undefined;
  readonly required?: boolean | undefined;
  readonly readOnly?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly className?: string | undefined;
}

const RTL_MARK = '\u200F';

// The arrow keys follow the date, which reads left to right on many a right-to-left page.
const directionOf = (locale: string): 'ltr' | 'rtl' => {
  const sample = new Intl.DateTimeFormat(locale).format(0);

  return sample.includes(RTL_MARK) ? 'rtl' : 'ltr';
};

const isOutside = (date: DateValue | null, min?: DateValue, max?: DateValue): boolean => {
  if (date === null) {
    return false;
  }

  const early = min !== undefined && date.compare(min) < 0;
  const late = max !== undefined && date.compare(max) > 0;

  return early || late;
};

const posted = (date: DateValue | undefined): string | undefined => {
  return date && toCalendarDate(date).toString();
};

export const DateInput: FC<DateInputProps> = ({
  value,
  onValueChange,
  label,
  hideLabel = false,
  size = 'md',
  min,
  max,
  locale = 'en-US',
  name,
  form,
  required = false,
  readOnly = false,
  disabled = false,
  invalid,
  hint,
  error,
  className,
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const inDisabledFieldset = useInDisabledFieldset();
  const inert = disabled || inDisabledFieldset;
  const outside = isOutside(value, min, max);
  const described = useField({
    hideLabel,
    size,
    disabled,
    hint,
    error,
    invalid: invalid ?? (outside || undefined),
  });
  const dir = directionOf(locale);
  const zone = getLocalTimeZone();
  const gregorian = new Intl.Locale(locale, { calendar: 'gregory' });

  const service = useMachine(dateInput.machine, {
    id,
    ids: elementId === undefined
      ? undefined
      : {
          segmentGroup: () => {
            return elementId;
          },
        },
    dir,
    defaultValue: value === null ? [] : [value],
    defaultPlaceholderValue: value ?? today(zone),
    // Zag 1.49 counts in Gregorian years whatever calendar the locale draws.
    locale: gregorian.toString(),
    readOnly,
    disabled: inert,
    invalid: described.invalid,
  });
  const api = dateInput.connect(service, normalizeProps);

  useDateDraft({
    api,
    value,
    onValueChange,
  });

  // The date has a direction of its own. The field around it keeps the page's.
  const rootMachine = omit(api.getRootProps(), ['dir']);
  const labelMachine = omit(api.getLabelProps(), ['dir']);
  const controlMachine = omit(api.getControlProps(), ['dir']);
  const hiddenMachine = omit(api.getHiddenInputProps(), [
    'type',
    'style',
    'defaultValue',
  ]);

  const rootProps = machinePart(
    rootMachine,
    cx('burni-date-input-field', className),
    field.root,
  );
  const labelProps = machinePart(
    labelMachine,
    'burni-field__label',
    field.label,
    hideLabel && reset.srOnly,
  );
  const boxProps = described.getShellProps(styles.shell, readOnly && styles.shellReadOnly);
  const shellProps = mergeProps(controlMachine, boxProps);
  const groupProps = machinePart(api.getSegmentGroupProps(), 'burni-date-input', styles.group);
  const inputProps = machinePart(
    hiddenMachine,
    'burni-date-input__input',
    reset.srOnly,
  );

  return (
    <div {...rootProps}>
      <label {...labelProps}>{label}</label>
      <div
        role="presentation"
        {...shellProps}
        onMouseDown={(event) => {
          event.preventDefault();
          api.focus();
        }}
      >
        <div
          {...passthrough(rest)}
          {...groupProps}
          {...described.getDescribedProps()}
        >
          {api
            .getSegments()
            .map((segment, index) => {
              const literal = segment.type === 'literal';
              const segmentProps = machinePart(
                api.getSegmentProps({ segment }),
                literal ? 'burni-date-input__literal' : 'burni-date-input__segment',
                literal ? styles.literal : styles.segment,
                segment.isPlaceholder && styles.placeholder,
                readOnly && !literal && styles.segmentReadOnly,
              );

              return (
                <span
                  key={`${segment.type}-${String(index)}`}
                  aria-required={ariaAttr(required && !literal)}
                  {...segmentProps}
                >
                  {segment.text}
                </span>
              );
            })}
        </div>
        <input
          {...inputProps}
          type="date"
          name={name}
          form={form}
          required={required}
          min={posted(min)}
          max={posted(max)}
          value={posted(value ?? undefined) ?? ''}
          aria-hidden="true"
          tabIndex={-1}
          onChange={noop}
          onFocus={() => {
            api.focus();
          }}
        />
      </div>
      {described.showHint && <span {...described.getHintProps()}>{hint}</span>}
      {described.showError && <span {...described.getErrorProps()}>{error}</span>}
    </div>
  );
};
