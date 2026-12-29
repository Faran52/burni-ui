import {
  type ControlProps,
  cx,
  field,
  part,
  passthrough,
  type PassthroughProps,
} from '@burni-ui/design';
import { useField } from '@hooks/useField.ts';

import type { FC, ReactNode } from 'react';

export interface FieldControlProps extends ControlProps {
  readonly required: boolean;
}

export interface FieldProps extends PassthroughProps {
  // Draws the control, which takes everything it is given.
  readonly children: (control: FieldControlProps) => ReactNode;
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  readonly required?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly className?: string | undefined;
}

export const Field: FC<FieldProps> = ({
  children,
  label,
  hideLabel = false,
  required = false,
  invalid,
  hint,
  error,
  className,
  ...rest
}) => {
  const api = useField({
    hideLabel,
    hint,
    error,
    invalid,
  });

  const control: FieldControlProps = {
    ...api.getControlProps(),
    required,
  };

  const rootProps = part(cx('burni-field', className), field.root);

  return (
    <div
      {...passthrough(rest)}
      {...rootProps}
    >
      <label {...api.getLabelProps()}>
        {label}
        {required && (
          <span {...part('burni-field__required', field.required)} aria-hidden="true">*</span>
        )}
      </label>
      {children(control)}
      {api.showHint && <span {...api.getHintProps()}>{hint}</span>}
      {api.showError && <span {...api.getErrorProps()}>{error}</span>}
    </div>
  );
};
