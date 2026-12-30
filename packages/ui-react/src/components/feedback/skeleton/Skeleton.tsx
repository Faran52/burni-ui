import {
  cx,
  part,
  passthrough,
  type PassthroughProps,
  skeletonStyles as styles,
  type StyleProp,
} from '@burni-ui/design';

import type { AnimationEvent, FC } from 'react';

export interface SkeletonProps extends PassthroughProps {
  // A cap, not a fixed measure: it still shrinks into a narrow column.
  readonly width?: string | undefined;
  readonly height?: string | undefined;
  readonly round?: boolean | undefined;
  readonly className?: string | undefined;
  // The composition escape hatch, for a shape this does not name: a radius, a mask, an aspect.
  readonly style?: StyleProp;
}

// Counted from when the page opened, so bars drawn at different times sweep as one.
const joinClock = ({ currentTarget }: AnimationEvent<HTMLElement>): void => {
  currentTarget
    .getAnimations({ subtree: true })
    .forEach((animation) => {
      animation.startTime = 0;
    });
};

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
  const rootProps = part(
    cx('burni-skeleton', className),
    styles.base,
    styles.size(width, height),
    round && styles.round,
    style,
  );

  return (
    <span
      aria-hidden="true"
      {...passthrough(rest)}
      {...rootProps}
      onAnimationStart={joinClock}
    />
  );
};
