import { cx, iconButtonStyles as styles } from '@linteljs/ui';

import { Button } from '@primitives/button/Button.tsx';

import type { Intent, PassthroughProps } from '@linteljs/ui';
import type { ButtonSize, ButtonVariant } from '@primitives/button/Button.tsx';
import type { FC, ReactNode } from 'react';

export interface IconButtonProps extends PassthroughProps {
  // The accessible name, and the hover name, since the control has no visible text.
  readonly label: string;
  readonly children: ReactNode;
  readonly variant?: ButtonVariant | undefined;
  readonly size?: ButtonSize | undefined;
  readonly intent?: Intent | undefined;
  // A toggle's on state. Omitted, the control is an action and announces no state at all.
  readonly pressed?: boolean | undefined;
  readonly busy?: boolean | undefined;
  readonly onClick?: (() => void)
    | undefined;
  readonly className?: string | undefined;
}

export const IconButton: FC<IconButtonProps> = ({
  label,
  children,
  variant = 'ghost',
  size = 'md',
  intent = 'default',
  pressed,
  busy = false,
  onClick,
  className,
  ...rest
}) => {
  return (
    <Button
      variant={variant}
      size={size}
      intent={intent}
      busy={busy}
      onClick={onClick}
      control={{ title: label }}
      aria-label={label}
      aria-pressed={pressed}
      className={cx('lnt-icon-button', className)}
      style={[styles.base, styles[size], pressed === true && styles.pressed]}
      {...rest}
    >
      {children}
    </Button>
  );
};
