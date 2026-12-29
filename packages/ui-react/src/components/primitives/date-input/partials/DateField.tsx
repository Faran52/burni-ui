import {
  ariaAttr,
  cx,
  dateInputStyles as styles,
  field,
  passthrough,
  reset,
} from '@burni-ui/design';
import { useDateDraft } from '@hooks/useDateDraft.ts';
import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import {
  DateFormatter,
  getLocalTimeZone,
  toCalendarDateTime,
  today,
} from '@internationalized/date';
import { machinePart } from '@utils/propsUtils.ts';
import * as dateInput from '@zag-js/date-input';
import { mergeProps, normalizeProps } from '@zag-js/react';
import { noop, omit } from 'es-toolkit';
import {
  type ClipboardEvent,
  type FC,
  type ReactNode,
  useId,
} from 'react';

import { useInDisabledFieldset } from '../../fieldset/Fieldset.tsx';
import { isOutside } from '../utils/limitUtils.ts';
import {
  atMinutes,
  type DateParts,
  LAST_MINUTE,
  readPasted,
  RULES,
  START,
  TIME_DAY,
  TIME_ONLY,
} from '../utils/partsUtils.ts';

import type { DateInputProps } from '../DateInput.tsx';

export interface DateFieldProps extends DateInputProps {
  // The element round the date, for a popup to stand under.
  readonly controlId?: string | undefined;
  readonly trailing?: ReactNode;
  readonly parts?: DateParts | undefined;
}

const RTL_MARK = '\u200F';

// The arrow keys follow the date, which reads left to right on many a right-to-left page.
const directionOf = (locale: string): 'ltr' | 'rtl' => {
  const sample = new Intl.DateTimeFormat(locale).format(0);

  return sample.includes(RTL_MARK) ? 'rtl' : 'ltr';
};

// DateInput, with room for the button DatePicker puts in it.
export const DateField: FC<DateFieldProps> = ({
  value: given,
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
  controlId,
  trailing,
  parts = 'day',
  className,
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const inDisabledFieldset = useInDisabledFieldset();
  const inert = disabled || inDisabledFieldset;
  const timed = parts !== 'day';
  const {
    inputType,
    granularity,
    write,
  } = RULES[parts];
  const value = timed && given !== null ? toCalendarDateTime(given) : given;
  const latest = timed && max !== undefined && !('hour' in max) ? atMinutes(max, LAST_MINUTE) : max;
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
  const day = parts === 'time' ? TIME_DAY : today(getLocalTimeZone());
  const start = timed ? atMinutes(day, START) : day;
  const gregorian = new Intl.Locale(locale, { calendar: 'gregory' }).toString();

  const service = useMachine(dateInput.machine, {
    id,
    ids: {
      control: controlId,
      segmentGroup: elementId === undefined
        ? undefined
        : () => {
            return elementId;
          },
    },
    dir,
    defaultValue: value === null ? [] : [value],
    defaultPlaceholderValue: value ?? start,
    // Zag 1.49 counts in Gregorian years whatever calendar the locale draws.
    locale: gregorian,
    granularity,
    ...parts === 'time' && { formatter: new DateFormatter(gregorian, TIME_ONLY) },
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

  const paste = (event: ClipboardEvent<HTMLElement>): void => {
    const text = event.clipboardData
      .getData('text/plain')
      .trim();
    const pasted = readPasted(text, parts);

    event.preventDefault();
    event.stopPropagation();

    if (pasted !== undefined && !inert && !readOnly) {
      api.setValue([pasted]);
    }
  };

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
          onPasteCapture={timed ? paste : undefined}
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
          type={inputType}
          name={name}
          form={form}
          required={required}
          min={min && write(min)}
          max={latest && write(latest)}
          value={value === null ? '' : write(value)}
          aria-hidden="true"
          tabIndex={-1}
          onChange={noop}
          onFocus={() => {
            api.focus();
          }}
        />
        {trailing}
      </div>
      {described.showHint && <span {...described.getHintProps()}>{hint}</span>}
      {described.showError && <span {...described.getErrorProps()}>{error}</span>}
    </div>
  );
};
