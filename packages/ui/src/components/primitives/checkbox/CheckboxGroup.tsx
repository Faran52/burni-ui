import * as stylex from '@stylexjs/stylex';

import { cx, passthrough } from '@utils/propsUtils.ts';

import { styles } from './Checkbox.stylex.ts';

import type { PassthroughProps } from '@types';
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
  const groupProps = stylex.props(styles.group, nested && styles.groupChildren);

  return (
    <div
      role="group"
      aria-label={label}
      {...passthrough(rest)}
      {...groupProps}
      className={cx(nested ? 'lnt-checkbox-group__children' : 'lnt-checkbox-group', groupProps.className, className)}
    >
      {children}
    </div>
  );
};
