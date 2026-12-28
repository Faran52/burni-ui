import {
  cx,
  linkOverlayStyles as styles,
  part,
  passthrough,
  reset,
} from '@linteljs/design';

import type { PassthroughProps } from '@linteljs/design';
import type { FC, ReactNode } from 'react';

export interface LinkOverlayProps extends PassthroughProps {
  readonly children: ReactNode;
  readonly href: string;
  readonly external?: boolean | undefined;
  readonly onClick?: (() => void)
    | undefined;
  readonly className?: string | undefined;
}

// Its hit area is whichever positioned ancestor holds it, which a Card already is.
export const LinkOverlay: FC<LinkOverlayProps> = ({
  children,
  href,
  external = false,
  onClick,
  className,
  ...rest
}) => {
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      onClick={onClick}
      {...passthrough(rest)}
      {...part(cx('ljd-link-overlay', className), reset.focusRing, styles.root)}
    >
      {children}
    </a>
  );
};
