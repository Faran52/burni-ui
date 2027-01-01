import {
  cardStyles as styles,
  cx,
  part,
  passthrough,
  type PassthroughProps,
  reset,
} from '@burni-ui/design';
import { focusPressed } from '@utils/focusUtils.ts';

import { useMaterialTier } from '../material/Material.tsx';

import type { FC, ReactNode } from 'react';

export interface CardProps extends PassthroughProps {
  readonly children: ReactNode;
  // A small heading. Absent prints nothing.
  readonly title?: string | undefined;
  // Trailing the title: scope reads left, actions read right.
  readonly action?: ReactNode;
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
  const pressable = href === undefined && onClick !== undefined;
  const body = (
    <>
      {title !== undefined && (
        <div {...part('burni-card__head', styles.head)}>
          <div {...part('burni-card__title', styles.title)}>{title}</div>
          {action}
        </div>
      )}
      {children}
    </>
  );

  const rootProps = part(
    cx('burni-card', className),
    reset.bareButton,
    reset.focusRing,
    styles.root,
    flat && styles.flat,
    interactive && styles.interactive,
    pressable && styles.button,
    interactive && flat && styles.interactiveFlat,
    disabled && styles.disabled,
  );
  const shared = {
    ...passthrough(rest),
    ...rootProps,
    'data-interactive': interactive ? '' : undefined,
    'aria-disabled': disabled || undefined,
  };

  // A disabled link is a span: an impossible action is absent, not greyed and still focusable.
  if (href !== undefined && !disabled) {
    return <a {...shared} href={href}>{body}</a>;
  }

  if (onClick !== undefined && !disabled) {
    return (
      <button
        {...shared}
        type="button"
        onClick={(event) => {
          focusPressed(event);
          onClick();
        }}
      >
        {body}
      </button>
    );
  }

  return <div {...shared}>{body}</div>;
};
