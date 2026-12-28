import {
  cx,
  part,
  passthrough,
  stackStyles as styles,
} from '@linteljs/design';

import type { PassthroughProps } from '@linteljs/design';
import type { FC, ReactNode } from 'react';

export type StackDirection = 'column' | 'row';

export type StackGap = 'xs' | 'sm' | 'md' | 'lg';

export type StackAlign = 'start' | 'center' | 'end' | 'stretch';

export interface StackProps extends PassthroughProps {
  readonly children: ReactNode;
  readonly direction?: StackDirection | undefined;
  readonly gap?: StackGap | undefined;
  // Defaults to centre in a row and stretch in a column, which is what each one is almost always for.
  readonly align?: StackAlign | undefined;
  // A row only. A column has nothing to wrap onto.
  readonly wrap?: boolean | undefined;
  readonly className?: string | undefined;
}

export const Stack: FC<StackProps> = ({
  children,
  direction = 'column',
  gap = 'md',
  align,
  wrap = false,
  className,
  ...rest
}) => {
  const row = direction === 'row';

  return (
    <div
      data-direction={direction}
      data-gap={gap}
      {...passthrough(rest)}
      {...part(
        cx('ljd-stack', className),
        styles.root,
        row && styles.row,
        row && wrap && styles.wrap,
        styles[gap],
        styles[align ?? (row ? 'center' : 'stretch')],
      )}
    >
      {children}
    </div>
  );
};
