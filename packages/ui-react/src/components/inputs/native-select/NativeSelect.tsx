import {
  cx,
  dataAttr,
  field,
  groupRuns,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  selectStyles as styles,
} from '@burni-ui/design';
import { useField } from '@hooks/useField.ts';
import {
  FieldNotes,
  Icon,
  type ListOption,
} from '@internal';
import { compact } from 'es-toolkit';
import {
  type FC,
  Fragment,
  useId,
  useLayoutEffect,
  useRef,
} from 'react';

export interface NativeSelectProps extends PassthroughProps {
  readonly options: readonly ListOption[];
  readonly value: string | null;
  readonly onValueChange: (value: string) => void;
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  // Dimmer than a value, so an empty control does not read as filled in.
  readonly placeholder?: string | undefined;
  readonly size?: 'sm' | 'md' | undefined;
  readonly name?: string | undefined;
  readonly form?: string | undefined;
  readonly required?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly className?: string | undefined;
}

export const NativeSelect: FC<NativeSelectProps> = ({
  options,
  value,
  onValueChange,
  label,
  hideLabel = false,
  placeholder = 'Choose',
  size = 'md',
  name,
  form,
  required,
  disabled = false,
  invalid,
  hint,
  error,
  className,
  ...rest
}) => {
  const id = useId();
  const controlRef = useRef<HTMLSelectElement>(null);
  const described = useField({
    size,
    disabled,
    hint,
    error,
    invalid,
  });

  // A form that is reset goes back to these, and React sets none of them.
  useLayoutEffect(() => {
    compact([controlRef.current])
      .flatMap((control) => {
        const drawn = [...control.options];

        return drawn;
      })
      .forEach((option) => {
        option.defaultSelected = option.value === (value ?? '');
      });
  }, [options, value]);

  const rootProps = part(cx('burni-select', className), styles.select);

  return (
    <span
      data-size={size}
      data-invalid={dataAttr(described.invalid)}
      {...passthrough(rest)}
      {...rootProps}
    >
      <label
        htmlFor={id}
        {...part('burni-select__label', field.label, styles.label, hideLabel && reset.srOnly)}
      >
        {label}
      </label>
      <select
        ref={controlRef}
        id={id}
        value={value ?? ''}
        name={name}
        form={form}
        required={required}
        disabled={disabled}
        {...described.getDescribedProps()}
        onChange={(event) => {
          onValueChange(event.target.value);
        }}
        {...part(
          'burni-select__control',
          reset.bareInput,
          reset.focusRing,
          styles.control,
          size === 'sm' ? styles.controlSm : styles.controlMd,
          styles.native,
          value === null && styles.valuePlaceholder,
          disabled && styles.controlDisabled,
          described.invalid && styles.controlInvalid,
        )}
      >
        {value === null && (
          <option
            value=""
            disabled
            {...part('burni-select__option', styles.nativeOption)}
          >
            {placeholder}
          </option>
        )}
        {groupRuns(options)
          .map(({ group, items }, index) => {
            const run = items
              .map((option) => {
                return (
                  <option
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    {...part('burni-select__option', styles.nativeOption)}
                  >
                    {option.label}
                  </option>
                );
              });

            // By place, not by name: the same group can come up twice.
            const key = `run-${String(index)}`;

            return group === undefined
              ? <Fragment key={key}>{run}</Fragment>
              : <optgroup key={key} label={group}>{run}</optgroup>;
          })}
      </select>
      <FieldNotes
        api={described}
        hint={hint}
        error={error}
        style={field.notesFlush}
      />
      <span
        {...part('burni-select__mark', styles.mark, !hideLabel && styles.markBelowLabel)}
        aria-hidden="true"
      >
        <Icon name="chevronDown" size={12} />
      </span>
    </span>
  );
};
