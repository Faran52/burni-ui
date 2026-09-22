import {
  buttonStyles as styles,
  cx,
  passthrough,
  reset,
} from '@linteljs/ui';
import * as stylex from '@stylexjs/stylex';

import { useMaterialTier } from '@primitives/material/Material.tsx';

import type { PassthroughProps, StyleProp } from '@linteljs/ui';
import type {
  ButtonHTMLAttributes,
  FC,
  ReactNode,
} from 'react';

export type ButtonVariant = 'primary' | 'subtle' | 'ghost' | 'destructive';

export type ButtonSize = 'sm' | 'md';

export interface ButtonProps extends PassthroughProps {
  readonly children: ReactNode;
  readonly variant?: ButtonVariant | undefined;
  readonly size?: ButtonSize | undefined;
  // Momentary and awaiting a response. An impossible action is absent, never greyed, so there is
  // no general disabled prop.
  readonly busy?: boolean | undefined;
  readonly type?: ButtonHTMLAttributes<HTMLButtonElement>['type'] | undefined;
  readonly onClick?: (() => void)
    | undefined;
  /**
   * The one escape from the no-spreading rule, and it is narrow on purpose: a Zag machine hands
   * its trigger props to the control itself, and a wrapper around a button is two focusables and
   * a click that toggles twice.
   */
  readonly control?: ButtonHTMLAttributes<HTMLButtonElement> | undefined;
  readonly className?: string | undefined;
  readonly style?: StyleProp | undefined;
}

const RAISED = new Set<ButtonVariant>(['subtle', 'primary', 'destructive']);

const FLAT = {
  subtle: styles.flatSubtle,
  primary: styles.flatPrimary,
  destructive: styles.flatDestructive,
  ghost: styles.flatGhost,
} as const;

export const Button: FC<ButtonProps> = ({
  children,
  variant = 'subtle',
  size = 'md',
  busy = false,
  type = 'button',
  onClick,
  control,
  className,
  style,
  ...rest
}) => {
  const flat = useMaterialTier() === 'flat';
  const stylexProps = stylex.props(
    reset.bareButton,
    reset.focusRing,
    styles.base,
    RAISED.has(variant) && styles.raised,
    styles[variant],
    variant === 'ghost' && rest['data-tone'] === 'destructive' && styles.ghostDestructive,
    styles[size],
    flat && styles.flatBase,
    flat && FLAT[variant],
    busy && styles.disabled,
    style,
  );

  return (
    <button
      type={type}
      data-variant={variant}
      data-size={size}
      aria-disabled={busy || undefined}
      onClick={busy ? undefined : onClick}
      {...control}
      {...passthrough(rest)}
      {...stylexProps}
      className={cx('lnt-button', stylexProps.className, className)}
    >
      {children}
    </button>
  );
};
