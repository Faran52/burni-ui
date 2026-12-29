import {
  cx,
  inputGroupStyles as styles,
  part,
  passthrough,
  type PassthroughProps,
} from '@burni-ui/design';

import type { FC, ReactNode } from 'react';

export interface InputGroupProps extends PassthroughProps {
  // The field. It takes the free column, so an addon never squeezes it.
  readonly children: ReactNode;
  // Required: the group is what a reader lands on, and the field's own label names only the field.
  readonly label: string;
  readonly before?: ReactNode;
  readonly after?: ReactNode;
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

  const rootProps = part(cx('burni-input-group', className), styles.root, styles.columns(columns));

  return (
    <div
      role="group"
      aria-label={label}
      {...passthrough(rest)}
      {...rootProps}
    >
      {before !== undefined && (
        <span {...part('burni-input-group__before', styles.addon, ADDON[size])}>{before}</span>
      )}
      {children}
      {after !== undefined && (
        <span {...part('burni-input-group__after', styles.addon, ADDON[size])}>{after}</span>
      )}
    </div>
  );
};
