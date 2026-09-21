import { cx, passthrough } from '@utils/propsUtils.ts';

import type { PassthroughProps } from '@types';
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
  readonly className?: string | undefined;
}

export const Button: FC<ButtonProps> = ({
  children,
  variant = 'subtle',
  size = 'md',
  busy = false,
  type = 'button',
  onClick,
  className,
  ...rest
}) => {
  return (
    <button
      type={type}
      className={cx('lnt-button', className)}
      data-variant={variant}
      data-size={size}
      aria-disabled={busy || undefined}
      onClick={busy ? undefined : onClick}
      {...passthrough(rest)}
    >
      {children}
    </button>
  );
};
