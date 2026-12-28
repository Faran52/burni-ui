import {
  ariaAttr,
  cx,
  field,
  part,
  passthrough,
  reset,
  textareaStyles as styles,
} from '@linteljs/design';

import { useField } from '@hooks/useField.ts';

import type { PassthroughProps } from '@linteljs/design';
import type { FC } from 'react';

export interface TextareaProps extends PassthroughProps {
  readonly value: string;
  readonly onInput: (value: string) => void;
  // Required. Rendered visibly, or as the accessible name when hidden.
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  // Never a substitute for the label.
  readonly placeholder?: string | undefined;
  readonly rows?: number | undefined;
  readonly size?: 'sm' | 'md' | undefined;
  // The reader's handle, so it is on unless the layout around it cannot survive a taller box.
  readonly resizable?: boolean | undefined;
  readonly name?: string | undefined;
  readonly form?: string | undefined;
  readonly required?: boolean | undefined;
  readonly readOnly?: boolean | undefined;
  readonly maxLength?: number | undefined;
  readonly invalid?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly className?: string | undefined;
}

export const Textarea: FC<TextareaProps> = ({
  value,
  onInput,
  label,
  hideLabel = false,
  placeholder,
  rows = 4,
  size = 'md',
  resizable = true,
  name,
  form,
  required,
  readOnly,
  maxLength,
  invalid,
  disabled = false,
  hint,
  error,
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

  return (
    <div {...part(cx('ljd-field', className), field.root)}>
      <label {...api.getLabelProps()}>{label}</label>
      <div
        {...api.getShellProps(styles.shell, styles[size])}
        aria-disabled={ariaAttr(disabled)}
        {...passthrough(rest)}
      >
        <textarea
          {...api.getControlProps()}
          value={value}
          rows={rows}
          placeholder={placeholder}
          name={name}
          form={form}
          required={required}
          readOnly={readOnly}
          maxLength={maxLength}
          disabled={disabled}
          onChange={(event) => {
            onInput(event.target.value);
          }}
          {...part(
            'ljd-textarea__control',
            reset.bareInput,
            field.control,
            styles.control,
            !resizable && styles.fixed,
          )}
        />
      </div>
      {api.showHint && <span {...api.getHintProps()}>{hint}</span>}
      {api.showError && <span {...api.getErrorProps()}>{error}</span>}
    </div>
  );
};
