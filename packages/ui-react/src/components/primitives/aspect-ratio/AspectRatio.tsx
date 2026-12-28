import {
  aspectRatioStyles as styles,
  cx,
  part,
  passthrough,
} from '@linteljs/design';

import type { PassthroughProps, StyleProp } from '@linteljs/design';
import type { FC, ReactNode } from 'react';

export interface AspectRatioProps extends PassthroughProps {
  readonly children: ReactNode;
  // Width over height: 16 / 9 for a video, 1 for a thumbnail, 4 / 3 for a screenshot.
  readonly ratio?: number | undefined;
  readonly className?: string | undefined;
  // The composition escape hatch, for a shape this does not name: a radius, a border, a width.
  readonly style?: StyleProp | undefined;
}

export const AspectRatio: FC<AspectRatioProps> = ({
  children,
  ratio = 16 / 9,
  className,
  style,
  ...rest
}) => {
  return (
    <div
      {...passthrough(rest)}
      {...part(cx('ljd-aspect', className), styles.root, styles.ratio(ratio), style)}
    >
      {children}
    </div>
  );
};
