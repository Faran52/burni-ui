import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { cx, passthrough } from '@utils/propsUtils.ts';

import { Icon } from '@internal/icons/Icon.tsx';
import { reset } from '@internal/reset/Reset.stylex.ts';

import { styles } from './Input.stylex.ts';

import type { PassthroughProps } from '@types';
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
  const fieldProps = stylex.props(styles.field);
  const labelProps = stylex.props(styles.label, hideLabel && reset.srOnly);
  const rootProps = stylex.props(
    styles.root,
    styles[size],
    invalid && styles.invalid,
    disabled && styles.disabled,
  );
  const controlProps = stylex.props(
    reset.bareButton,
    styles.control,
    literal && styles.literal,
  );
  const markProps = stylex.props(styles.mark);
  const clearProps = stylex.props(reset.bareButton, reset.focusRing, styles.clear);
  const hintProps = stylex.props(styles.hint, invalid && styles.hintError);

  return (
    <div {...fieldProps} className={cx('lnt-field', fieldProps.className, className)}>
      <label
        htmlFor={id}
        {...labelProps}
        className={cx('lnt-field__label', labelProps.className)}
      >
        {label}
      </label>
      <div
        data-size={size}
        data-invalid={invalid || undefined}
        aria-disabled={disabled || undefined}
        {...passthrough(rest)}
        {...rootProps}
        className={cx('lnt-input', rootProps.className)}
      >
        {mark !== undefined && (
          <span {...markProps} className={cx('lnt-input__mark', markProps.className)} aria-hidden="true">
            {mark}
          </span>
        )}
        <input
          id={id}
          value={value}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-describedby={hint === undefined ? undefined : hintId}
          data-literal={literal || undefined}
          onChange={(event) => {
            onInput(event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && onEnter !== undefined) {
              onEnter();
            }
          }}
          {...controlProps}
          className={cx('lnt-input__control', controlProps.className)}
        />
        {onClear !== undefined && value !== '' && (
          <button
            type="button"
            aria-label={clearLabel}
            onClick={onClear}
            {...clearProps}
            className={cx('lnt-input__clear', clearProps.className)}
          >
            <Icon name="close" />
          </button>
        )}
      </div>
      {hint !== undefined && (
        <span
          id={hintId}
          data-tone={invalid ? 'error' : undefined}
          {...hintProps}
          className={cx('lnt-field__hint', hintProps.className)}
        >
          {hint}
        </span>
      )}
    </div>
  );
};
