import {
  cx,
  part,
  passthrough,
  reset,
  skipNavStyles as styles,
} from '@linteljs/design';

import type { PassthroughProps } from '@linteljs/design';
import type { FC, ReactNode } from 'react';

export interface SkipNavProps extends PassthroughProps {
  // The id of whatever the reader is trying to reach. The app owns putting it on the element.
  readonly targetId: string;
  readonly children?: ReactNode | undefined;
  readonly className?: string | undefined;
}

// First in the document, or it is not a skip: it has to come before what it skips.
export const SkipNav: FC<SkipNavProps> = ({
  targetId,
  children = 'Skip to content',
  className,
  ...rest
}) => {
  return (
    <a
      href={`#${targetId}`}
      {...passthrough(rest)}
      {...part(cx('ljd-skip-nav', className), reset.focusRing, styles.link)}
    >
      {children}
    </a>
  );
};
