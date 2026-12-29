import {
  cx,
  iconButtonStyles as styles,
  type Intent,
  type PassthroughProps,
} from '@burni-ui/design';
import { useTooltip } from '@hooks/useTooltip.tsx';
import { mergeProps } from '@zag-js/react';

import {
  Button,
  type ButtonSize,
  type ButtonVariant,
} from '../button/Button.tsx';

import type { Placement } from '@zag-js/tooltip';
import type {
  ButtonHTMLAttributes,
  FC,
  ReactNode,
} from 'react';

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
  readonly control?: ButtonHTMLAttributes<HTMLButtonElement> | undefined;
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
  control,
  hideTooltip = false,
  placement = 'top',
  className,
  ...rest
}) => {
  const tooltip = useTooltip({
    content: label,
    placement,
    disabled: hideTooltip,
  });

  const style = [
    styles.base,
    styles[size],
    pressed === true && styles.pressed,
  ];

  return (
    <>
      <Button
        variant={variant}
        size={size}
        intent={intent}
        busy={busy}
        onClick={onClick}
        control={mergeProps(tooltip.control, control ?? {})}
        aria-label={label}
        aria-pressed={pressed}
        className={cx('burni-icon-button', className)}
        style={style}
        {...rest}
      >
        {children}
      </Button>
      {tooltip.surface}
    </>
  );
};
