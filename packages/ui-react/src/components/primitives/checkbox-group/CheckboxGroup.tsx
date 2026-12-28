import {
  checkboxStyles as styles,
  cx,
  part,
  passthrough,
} from '@linteljs/design';

import type { PassthroughProps } from '@linteljs/design';
import type { FC, ReactNode } from 'react';

export interface CheckboxGroupProps extends PassthroughProps {
  readonly children: ReactNode;
  // Names the set, so a screen reader hears what the boxes have in common.
  readonly label: string;
  // Governed by whatever sits above them, and indented to say so.
  readonly nested?: boolean | undefined;
  readonly className?: string | undefined;
}

export const CheckboxGroup: FC<CheckboxGroupProps> = ({
  children,
  label,
  nested = false,
  className,
  ...rest
}) => {
  return (
    <div
      role="group"
      aria-label={label}
      {...passthrough(rest)}
      {...part(
        cx(nested ? 'ljd-checkbox-group__children' : 'ljd-checkbox-group', className),
        styles.group,
        nested && styles.groupChildren,
      )}
    >
      {children}
    </div>
  );
};
