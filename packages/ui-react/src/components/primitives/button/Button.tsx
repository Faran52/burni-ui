import {
  ariaAttr,
  buttonStyles as styles,
  cx,
  part,
  passthrough,
  reset,
} from '@linteljs/ui';
import { mergeProps } from '@zag-js/react';

import { useMaterialTier } from '@primitives/material/Material.tsx';

import type { PassthroughProps, StyleProp } from '@linteljs/ui';
import type {
  ButtonHTMLAttributes,
  FC,
  ReactNode,
} from 'react';

export type ButtonVariant = 'primary' | 'subtle' | 'ghost' | 'destructive';

export type ButtonSize = 'sm' | 'md';

export type ButtonTone = 'default' | 'destructive';

export interface ButtonProps extends PassthroughProps {
  readonly children: ReactNode;
  readonly variant?: ButtonVariant | undefined;
  readonly size?: ButtonSize | undefined;
  // Colours a ghost without promoting it to the destructive variant, which is a filled button.
  readonly tone?: ButtonTone | undefined;
  // Momentary and awaiting a response. An impossible action is absent, never greyed, so there is
  // no general disabled prop.
  readonly busy?: boolean | undefined;
  readonly type?: ButtonHTMLAttributes<HTMLButtonElement>['type'] | undefined;
  readonly onClick?: (() => void)
    | undefined;
  /**
   * The one escape from the no-spreading rule, and it is narrow on purpose: a Zag machine hands its
   * trigger props to the control itself, and a wrapper around a button is two focusables and a
   * click that toggles twice.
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
  tone = 'default',
  busy = false,
  type = 'button',
  onClick,
  control,
  className,
  style,
  ...rest
}) => {
  const flat = useMaterialTier() === 'flat';

  return (
    <button
      data-variant={variant}
      data-size={size}
      data-tone={tone === 'default' ? undefined : tone}
      aria-disabled={ariaAttr(busy)}
      {...mergeProps({
        type,
        onClick: busy ? undefined : onClick,
      }, control ?? {})}
      {...passthrough(rest)}
      {...part(
        cx('lnt-button', className),
        reset.bareButton,
        reset.focusRing,
        styles.base,
        RAISED.has(variant) && styles.raised,
        styles[variant],
        variant === 'ghost' && tone === 'destructive' && styles.ghostDestructive,
        styles[size],
        flat && styles.flatBase,
        flat && FLAT[variant],
        busy && styles.disabled,
        style,
      )}
    >
      {children}
    </button>
  );
};
