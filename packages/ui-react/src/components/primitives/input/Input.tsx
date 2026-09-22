import {
  ariaAttr,
  cx,
  dataAttr,
  field,
  inputStyles as styles,
  part,
  passthrough,
  reset,
} from '@linteljs/ui';
import { useId } from 'react';

import { Icon } from '@internal';

import type { PassthroughProps } from '@linteljs/ui';
import type { FC, ReactNode } from 'react';

export type InputSize = 'sm' | 'md';

export interface InputProps extends PassthroughProps {
  // Controlled. The component holds no state of its own.
  readonly value: string;
  readonly onInput: (value: string) => void;
  // Required. Rendered visibly, or as the accessible name when hidden.
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  // Never a substitute for the label.
  readonly placeholder?: string | undefined;
  readonly size?: InputSize | undefined;
  readonly literal?: boolean | undefined;
  // A leading mark, inside the ring.
  readonly mark?: ReactNode | undefined;
  // Renders the clear button when present, and only then.
  readonly onClear?: (() => void)
    | undefined;
  readonly onEnter?: (() => void)
    | undefined;
  readonly invalid?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  // Prints nothing when absent.
  readonly hint?: string | undefined;
  readonly clearLabel?: string | undefined;
  readonly className?: string | undefined;
}

export const Input: FC<InputProps> = ({
  value,
  onInput,
  label,
  hideLabel = false,
  placeholder,
  size = 'md',
  literal = false,
  mark,
  onClear,
  onEnter,
  invalid = false,
  disabled = false,
  hint,
  clearLabel = 'Clear',
  className,
  ...rest
}) => {
  const id = useId();
  const hintId = `${id}-hint`;

  return (
    <div {...part(cx('lnt-field', className), field.root)}>
      <label
        htmlFor={id}
        {...part('lnt-field__label', field.label, hideLabel && reset.srOnly)}
      >
        {label}
      </label>
      <div
        data-size={size}
        data-invalid={dataAttr(invalid)}
        aria-disabled={ariaAttr(disabled)}
        {...passthrough(rest)}
        {...part(
          'lnt-input',
          field.shell,
          field[size],
          invalid && field.invalid,
          disabled && field.disabled,
        )}
      >
        {mark !== undefined && (
          <span {...part('lnt-input__mark', styles.mark)} aria-hidden="true">
            {mark}
          </span>
        )}
        <input
          id={id}
          value={value}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={ariaAttr(invalid)}
          aria-describedby={hint === undefined ? undefined : hintId}
          data-literal={dataAttr(literal)}
          onChange={(event) => {
            onInput(event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && onEnter !== undefined) {
              onEnter();
            }
          }}
          {...part('lnt-input__control', reset.bareButton, field.control, literal && styles.literal)}
        />
        {onClear !== undefined && value !== '' && (
          <button
            type="button"
            aria-label={clearLabel}
            onClick={onClear}
            {...part('lnt-input__clear', reset.bareButton, reset.focusRing, styles.clear)}
          >
            <Icon name="close" size={12} />
          </button>
        )}
      </div>
      {hint !== undefined && (
        <span
          id={hintId}
          data-tone={invalid ? 'error' : undefined}
          {...part('lnt-field__hint', field.hint, invalid && field.hintError)}
        >
          {hint}
        </span>
      )}
    </div>
  );
};
