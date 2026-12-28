import {
  cx,
  inputGroupStyles as styles,
  part,
  passthrough,
} from '@linteljs/design';

import type { PassthroughProps } from '@linteljs/design';
import type { FC, ReactNode } from 'react';

export interface InputGroupProps extends PassthroughProps {
  // The field. It takes the free column, so an addon never squeezes it.
  readonly children: ReactNode;
  // Required: the group is what a reader lands on, and the field's own label names only the field.
  readonly label: string;
  readonly before?: ReactNode | undefined;
  readonly after?: ReactNode | undefined;
  // Matches the field it sits beside, so a bare addon lines up with the control and not its label.
  readonly size?: 'sm' | 'md' | undefined;
  readonly className?: string | undefined;
}

const ADDON = {
  sm: styles.addonSm,
  md: styles.addonMd,
} as const;

export const InputGroup: FC<InputGroupProps> = ({
  children,
  label,
  before,
  after,
  size = 'md',
  className,
  ...rest
}) => {
  const columns = `${before === undefined ? '' : 'auto '}1fr${after === undefined ? '' : ' auto'}`;

  return (
    <div
      role="group"
      aria-label={label}
      {...passthrough(rest)}
      {...part(cx('ljd-input-group', className), styles.root, styles.columns(columns))}
    >
      {before !== undefined && (
        <span {...part('ljd-input-group__before', styles.addon, ADDON[size])}>{before}</span>
      )}
      {children}
      {after !== undefined && (
        <span {...part('ljd-input-group__after', styles.addon, ADDON[size])}>{after}</span>
      )}
    </div>
  );
};
