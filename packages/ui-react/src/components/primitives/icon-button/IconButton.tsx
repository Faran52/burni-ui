import { cx, iconButtonStyles as styles } from '@linteljs/ui';

import { useTooltip } from '@hooks/useTooltip.tsx';
import { Button } from '@primitives/button/Button.tsx';

import type { Intent, PassthroughProps } from '@linteljs/ui';
import type { ButtonSize, ButtonVariant } from '@primitives/button/Button.tsx';
import type { Placement } from '@zag-js/tooltip';
import type { FC, ReactNode } from 'react';

export interface IconButtonProps extends PassthroughProps {
  // The accessible name, and the tooltip, since the control has no visible text.
  readonly label: string;
  readonly children: ReactNode;
  readonly variant?: ButtonVariant | undefined;
  readonly size?: ButtonSize | undefined;
  readonly intent?: Intent | undefined;
  // Omitted, this is an action and announces no state at all.
  readonly pressed?: boolean | undefined;
  readonly busy?: boolean | undefined;
  readonly onClick?: (() => void)
    | undefined;
  // For a control whose name is already beside it, in a toolbar that labels itself.
  readonly hideTooltip?: boolean | undefined;
  readonly placement?: Placement | undefined;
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
  hideTooltip = false,
  placement = 'top',
  className,
  ...rest
}) => {
  const { control, surface } = useTooltip({
    content: label,
    placement,
    disabled: hideTooltip,
  });

  return (
    <>
      <Button
        variant={variant}
        size={size}
        intent={intent}
        busy={busy}
        onClick={onClick}
        control={control}
        aria-label={label}
        aria-pressed={pressed}
        className={cx('lnt-icon-button', className)}
        style={[styles.base, styles[size], pressed === true && styles.pressed]}
        {...rest}
      >
        {children}
      </Button>
      {surface}
    </>
  );
};
