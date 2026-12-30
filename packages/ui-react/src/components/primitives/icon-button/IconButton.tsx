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
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  FC,
  ReactNode,
} from 'react';

export interface IconButtonBaseProps extends PassthroughProps {
  // The accessible name, and the tooltip, since the control has no visible text.
  readonly label: string;
  readonly children: ReactNode;
  readonly variant?: ButtonVariant | undefined;
  readonly size?: ButtonSize | undefined;
  readonly intent?: Intent | undefined;
  readonly onClick?: (() => void)
    | undefined;
  // For a control whose name is already beside it, in a toolbar that labels itself.
  readonly hideTooltip?: boolean | undefined;
  readonly placement?: Placement | undefined;
  readonly className?: string | undefined;
}

export interface IconButtonActionProps extends IconButtonBaseProps {
  // Omitted, this is an action and announces no state at all.
  readonly pressed?: boolean | undefined;
  readonly busy?: boolean | undefined;
  readonly control?: ButtonHTMLAttributes<HTMLButtonElement> | undefined;
  readonly href?: undefined;
  readonly target?: undefined;
  readonly rel?: undefined;
}

export interface IconButtonLinkProps extends IconButtonBaseProps {
  readonly href: string;
  readonly target?: string | undefined;
  readonly rel?: string | undefined;
  readonly control?: AnchorHTMLAttributes<HTMLAnchorElement> | undefined;
  readonly pressed?: undefined;
  readonly busy?: undefined;
}

export type IconButtonProps = IconButtonActionProps | IconButtonLinkProps;

export const IconButton: FC<IconButtonProps> = ({
  label,
  children,
  variant = 'ghost',
  size = 'md',
  intent = 'default',
  pressed,
  onClick,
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

  const shared = {
    variant,
    size,
    intent,
    onClick,
    'aria-label': label,
    'className': cx('burni-icon-button', className),
    style,
  };

  return (
    <>
      {rest.href === undefined
        ? (
            <Button
              {...shared}
              aria-pressed={pressed}
              {...rest}
              control={mergeProps(tooltip.control, rest.control)}
            >
              {children}
            </Button>
          )
        : (
            <Button
              {...shared}
              {...rest}
              control={mergeProps(tooltip.control, rest.control)}
            >
              {children}
            </Button>
          )}
      {tooltip.surface}
    </>
  );
};
