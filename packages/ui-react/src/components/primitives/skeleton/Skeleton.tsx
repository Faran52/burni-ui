import {
  cx,
  part,
  passthrough,
  skeletonStyles as styles,
} from '@linteljs/design';

import type { PassthroughProps, StyleProp } from '@linteljs/design';
import type { FC } from 'react';

export interface SkeletonProps extends PassthroughProps {
  // A cap, not a fixed measure: it still shrinks into a narrow column.
  readonly width?: string | undefined;
  readonly height?: string | undefined;
  readonly round?: boolean | undefined;
  readonly className?: string | undefined;
  // The composition escape hatch, for a shape this does not name: a radius, a mask, an aspect.
  readonly style?: StyleProp | undefined;
}

// Decorative: what is loading is announced by whatever owns the region, and a row of bars
// announced one by one is noise.
export const Skeleton: FC<SkeletonProps> = ({
  width = '100%',
  height = '9px',
  round = false,
  className,
  style,
  ...rest
}) => {
  return (
    <span
      aria-hidden="true"
      {...passthrough(rest)}
      {...part(
        cx('ljd-skeleton', className),
        styles.base,
        styles.size(width, height),
        round && styles.round,
        style,
      )}
    />
  );
};
