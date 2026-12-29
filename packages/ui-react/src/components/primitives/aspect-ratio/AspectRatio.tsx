import {
  aspectRatioStyles as styles,
  cx,
  part,
  passthrough,
  type PassthroughProps,
  type StyleProp,
} from '@burni-ui/design';

import type { FC, ReactNode } from 'react';

export interface AspectRatioProps extends PassthroughProps {
  readonly children: ReactNode;
  // Width over height: 16 / 9 for a video, 1 for a thumbnail, 4 / 3 for a screenshot.
  readonly ratio?: number | undefined;
  readonly className?: string | undefined;
  // The composition escape hatch, for a shape this does not name: a radius, a border, a width.
  readonly style?: StyleProp;
}

const VIDEO = {
  width: 16,
  height: 9,
};
const VIDEO_RATIO = VIDEO.width / VIDEO.height;

export const AspectRatio: FC<AspectRatioProps> = ({
  children,
  ratio = VIDEO_RATIO,
  className,
  style,
  ...rest
}) => {
  const rootProps = part(cx('burni-aspect', className), styles.root, styles.ratio(ratio), style);

  return (
    <div
      {...passthrough(rest)}
      {...rootProps}
    >
      {children}
    </div>
  );
};
