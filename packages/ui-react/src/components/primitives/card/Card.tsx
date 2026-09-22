import {
  cardStyles as styles,
  cx,
  passthrough,
  reset,
} from '@linteljs/ui';
import * as stylex from '@stylexjs/stylex';

import { useMaterialTier } from '@primitives/material/Material.tsx';

import type { PassthroughProps } from '@linteljs/ui';
import type { FC, ReactNode } from 'react';

export interface CardProps extends PassthroughProps {
  readonly children: ReactNode;
  // The eyebrow. Absent prints nothing.
  readonly title?: string | undefined;
  // Trailing the title: scope reads left, actions read right.
  readonly action?: ReactNode | undefined;
  readonly href?: string | undefined;
  readonly onClick?: (() => void)
    | undefined;
  readonly disabled?: boolean | undefined;
  readonly className?: string | undefined;
}

export const Card: FC<CardProps> = ({
  children,
  title,
  action,
  href,
  onClick,
  disabled = false,
  className,
  ...rest
}) => {
  const flat = useMaterialTier() === 'flat';
  const interactive = href !== undefined || onClick !== undefined;
  const rootProps = stylex.props(
    reset.bareButton,
    reset.focusRing,
    styles.root,
    flat && styles.flat,
    interactive && styles.interactive,
    interactive && flat && styles.interactiveFlat,
    disabled && styles.disabled,
  );
  const headProps = stylex.props(styles.head);
  const titleProps = stylex.props(styles.title);

  const body = (
    <>
      {title !== undefined && (
        <div {...headProps} className={cx('lnt-card__head', headProps.className)}>
          <div {...titleProps} className={cx('lnt-card__title', titleProps.className)}>{title}</div>
          {action}
        </div>
      )}
      {children}
    </>
  );

  const shared = {
    ...passthrough(rest),
    ...rootProps,
    'className': cx('lnt-card', rootProps.className, className),
    'data-interactive': interactive ? '' : undefined,
    'aria-disabled': disabled || undefined,
  };

  // A disabled link is a span: an impossible action is absent, not greyed and still focusable.
  if (href !== undefined && !disabled) {
    return <a {...shared} href={href}>{body}</a>;
  }

  if (onClick !== undefined && !disabled) {
    return <button {...shared} type="button" onClick={onClick}>{body}</button>;
  }

  return <div {...shared}>{body}</div>;
};
