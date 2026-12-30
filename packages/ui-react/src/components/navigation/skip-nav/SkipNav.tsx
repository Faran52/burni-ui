import {
  cx,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  skipNavStyles as styles,
  surface,
} from '@burni-ui/design';
import { useBend } from '@hooks/useBend.ts';

import type { FC, ReactNode } from 'react';

export interface SkipNavProps extends PassthroughProps {
  // The id of whatever the reader is trying to reach. The app owns putting it on the element.
  readonly targetId: string;
  readonly children?: ReactNode;
  readonly className?: string | undefined;
}

// First in the document, or it is not a skip: it has to come before what it skips.
export const SkipNav: FC<SkipNavProps> = ({
  targetId,
  children = 'Skip to content',
  className,
  ...rest
}) => {
  const bend = useBend();
  const rootProps = part(cx('burni-skip-nav', className), reset.focusRing, surface.glass, styles.link);

  return (
    <a
      ref={bend}
      href={`#${targetId}`}
      {...passthrough(rest)}
      {...rootProps}
    >
      {children}
    </a>
  );
};
