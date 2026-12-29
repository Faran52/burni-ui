import {
  checkboxStyles as styles,
  cx,
  part,
  passthrough,
  type PassthroughProps,
} from '@burni-ui/design';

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
  const childrenProps = part(
    cx(nested ? 'burni-checkbox-group__children' : 'burni-checkbox-group', className),
    styles.group,
    nested && styles.groupChildren,
  );

  return (
    <div
      role="group"
      aria-label={label}
      {...passthrough(rest)}
      {...childrenProps}
    >
      {children}
    </div>
  );
};
