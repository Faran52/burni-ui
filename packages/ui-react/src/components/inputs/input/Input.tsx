import {
  cx,
  dataAttr,
  field,
  inputStyles as styles,
  part,
  passthrough,
  type PassthroughProps,
  reset,
} from '@burni-ui/design';
import { useField } from '@hooks/useField.ts';
import { FieldNotes, Icon } from '@internal';
import { compact } from 'es-toolkit';
import {
  type FC,
  type ReactNode,
  useRef,
} from 'react';

export type InputSize = 'sm' | 'md';

export interface InputProps extends PassthroughProps {
  // Controlled. The component holds no state of its own.
  readonly value: string;
  readonly onValueChange: (value: string) => void;
  // Required. Rendered visibly, or as the accessible name when hidden.
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  // Never a substitute for the label.
  readonly placeholder?: string | undefined;
  readonly size?: InputSize | undefined;
  readonly literal?: boolean | undefined;
  // A leading mark, inside the ring.
  readonly mark?: ReactNode;
  // Heard by a screen reader, unlike `mark`, and it may hold a button.
  readonly trailing?: ReactNode;
  // Renders the clear button when present, and only then.
  readonly onClear?: (() => void)
    | undefined;
  readonly onEnter?: (() => void)
    | undefined;
  // A control with no name posts nothing, which is why these are not optional extras.
  readonly name?: string | undefined;
  readonly form?: string | undefined;
  readonly required?: boolean | undefined;
  readonly readOnly?: boolean | undefined;
  readonly maxLength?: number | undefined;
  readonly invalid?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly clearLabel?: string | undefined;
  readonly className?: string | undefined;
}

export const Input: FC<InputProps> = ({
  value,
  onValueChange,
  label,
  hideLabel = false,
  placeholder,
  size = 'md',
  literal = false,
  mark,
  trailing,
  onClear,
  onEnter,
  name,
  form,
  required,
  readOnly = false,
  maxLength,
  invalid,
  disabled = false,
  hint,
  error,
  clearLabel = 'Clear',
  className,
  ...rest
}) => {
  const api = useField({
    hideLabel,
    size,
    disabled,
    hint,
    error,
    invalid,
  });

  const controlRef = useRef<HTMLInputElement>(null);
  const clearable = value !== '' && !disabled && !readOnly;
  const rootProps = part(cx('burni-field', className), field.root, field.column);

  return (
    <div {...rootProps}>
      <label {...api.getLabelProps()}>{label}</label>
      <div
        {...api.getShellProps()}
        {...passthrough(rest)}
      >
        {mark !== undefined && (
          <span {...part('burni-input__mark', styles.mark)} aria-hidden="true">
            {mark}
          </span>
        )}
        <input
          {...api.getControlProps()}
          ref={controlRef}
          value={value}
          placeholder={placeholder}
          name={name}
          form={form}
          required={required}
          readOnly={readOnly}
          maxLength={maxLength}
          disabled={disabled}
          data-literal={dataAttr(literal)}
          onChange={(event) => {
            onValueChange(event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && onEnter !== undefined) {
              onEnter();
            }
          }}
          {...part('burni-input__control', reset.bareInput, field.control, literal && styles.literal)}
        />
        {onClear !== undefined && (
          <button
            type="button"
            aria-label={clearLabel}
            disabled={!clearable}
            onClick={() => {
              onClear();

              compact([controlRef.current])
                .forEach((control) => {
                  control.focus();
                });
            }}
            {...part('burni-input__clear', reset.bareButton, reset.focusRing, styles.clear)}
          >
            <span {...part('burni-input__clear-disc', styles.disc)}>
              <Icon
                name="close"
                size={10}
                style={styles.cross}
              />
            </span>
          </button>
        )}
        {trailing !== undefined && (
          <span {...part('burni-input__trailing', styles.trailing)}>{trailing}</span>
        )}
      </div>
      <FieldNotes
        api={api}
        hint={hint}
        error={error}
      />
    </div>
  );
};
