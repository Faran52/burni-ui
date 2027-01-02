import {
  ariaAttr,
  buttonStyles as styles,
  cx,
  type Intent,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  type StyleProp,
} from '@burni-ui/design';
import { focusPressed } from '@utils/focusUtils.ts';
import { mergeProps } from '@zag-js/react';
import {
  type ButtonHTMLAttributes,
  type ComponentProps,
  type FC,
  type PointerEvent,
  type ReactNode,
  useState,
} from 'react';

import { Spinner } from '../../feedback/spinner/Spinner.tsx';
import { useMaterialTier } from '../../layout/material/Material.tsx';

export type ButtonVariant = 'primary' | 'subtle' | 'ghost' | 'destructive';

export type ButtonSize = 'sm' | 'md';

export interface ButtonBaseProps extends PassthroughProps {
  readonly children: ReactNode;
  readonly variant?: ButtonVariant | undefined;
  readonly size?: ButtonSize | undefined;
  // Colours a ghost without promoting it to the destructive variant, which is a filled button.
  readonly intent?: Intent | undefined;
  readonly onClick?: (() => void)
    | undefined;
  readonly className?: string | undefined;
  readonly style?: StyleProp;
}

export interface ButtonActionProps extends ButtonBaseProps {
  // Momentary and awaiting a response. An impossible action is absent, never greyed, so there is
  // no general disabled prop.
  readonly busy?: boolean | undefined;
  readonly type?: ButtonHTMLAttributes<HTMLButtonElement>['type'];
  // The one escape from the no-spreading rule: a machine's trigger props must land on the control.
  readonly control?: ComponentProps<'button'> | undefined;
  readonly href?: undefined;
  readonly target?: undefined;
  readonly rel?: undefined;
}

export interface ButtonLinkProps extends ButtonBaseProps {
  readonly href: string;
  readonly target?: string | undefined;
  readonly rel?: string | undefined;
  // Its onClick gets the event, which is where a router takes the navigation over.
  readonly control?: ComponentProps<'a'> | undefined;
  readonly busy?: undefined;
  readonly type?: undefined;
}

export type ButtonProps = ButtonActionProps | ButtonLinkProps;

const RAISED = new Set<ButtonVariant>([
  'subtle',
  'primary',
  'destructive',
]);

const FLAT = {
  subtle: styles.flatSubtle,
  primary: styles.flatPrimary,
  destructive: styles.flatDestructive,
  ghost: styles.flatGhost,
} as const;

// Written to the element, since a render on every move is a render too many.
const followPointer = ({
  clientX,
  clientY,
  currentTarget,
}: PointerEvent<HTMLElement>): void => {
  const { left, top } = currentTarget.getBoundingClientRect();

  currentTarget.style.setProperty('--burni-x', `${String(clientX - left)}px`);
  currentTarget.style.setProperty('--burni-y', `${String(clientY - top)}px`);
};

export const Button: FC<ButtonProps> = ({
  children,
  variant = 'subtle',
  size = 'md',
  intent = 'default',
  busy = false,
  type = 'button',
  onClick,
  control,
  href,
  target,
  rel,
  className,
  style,
  ...rest
}) => {
  const flat = useMaterialTier() === 'flat';
  const lit = RAISED.has(variant) && !flat;
  const [spinner, setSpinner] = useState({
    busy,
    turned: false,
  });

  if (spinner.busy !== busy) {
    setSpinner({
      busy,
      turned: true,
    });
  }

  const rootProps = part(
    cx('burni-button', className),
    reset.bareButton,
    reset.focusRing,
    styles.base,
    styles.joined,
    RAISED.has(variant) && styles.raised,
    styles[variant],
    variant === 'ghost' && intent === 'destructive' && styles.ghostDestructive,
    styles[size],
    flat && styles.flatBase,
    flat && FLAT[variant],
    busy && styles.disabled,
    style,
  );

  // One that opens busy does not move, and one that was busy keeps its spinner to fade it out.
  const spinnerProps = part(
    'burni-button__busy',
    styles.busyCentred,
    spinner.turned && styles.busyEnter,
    !busy && styles.busyLeft,
  );

  const shared = {
    'data-variant': variant,
    'data-size': size,
    'data-intent': intent === 'default' ? undefined : intent,
    ...mergeProps({
      onClick: busy ? undefined : onClick,
      onPointerMove: lit ? followPointer : undefined,
    }, control, { onClick: focusPressed }),
    ...passthrough(rest),
    ...rootProps,
  };

  const label = (
    <span {...part('burni-button__label', styles.label, busy && styles.busyHidden)}>{children}</span>
  );

  if (href !== undefined) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        {...shared}
        ref={control?.ref}
      >
        {label}
      </a>
    );
  }

  return (
    <button
      type={type}
      aria-disabled={ariaAttr(busy)}
      aria-busy={ariaAttr(busy)}
      {...shared}
      ref={control?.ref}
    >
      {/* The spinner stands over the label rather than beside it, so the label keeps its space and
          the button is the same width busy as it was idle. */}
      {(busy || spinner.turned) && (
        <span {...spinnerProps}>
          <Spinner />
        </span>
      )}
      {label}
    </button>
  );
};
