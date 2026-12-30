import {
  cx,
  linkOverlayStyles as styles,
  part,
  passthrough,
  type PassthroughProps,
  reset,
} from '@burni-ui/design';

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
  const rootProps = part(cx('burni-link-overlay', className), reset.focusRing, styles.root);

  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      onClick={onClick}
      {...passthrough(rest)}
      {...rootProps}
    >
      {children}
    </a>
  );
};
