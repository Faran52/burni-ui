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
import { mergeProps } from '@zag-js/react';
import {
  type ButtonHTMLAttributes,
  type FC,
  type ReactNode,
  useState,
} from 'react';

import { useMaterialTier } from '../material/Material.tsx';
import { Spinner } from '../spinner/Spinner.tsx';

export type ButtonVariant = 'primary' | 'subtle' | 'ghost' | 'destructive';

export type ButtonSize = 'sm' | 'md';

export interface ButtonProps extends PassthroughProps {
  readonly children: ReactNode;
  readonly variant?: ButtonVariant | undefined;
  readonly size?: ButtonSize | undefined;
  // Colours a ghost without promoting it to the destructive variant, which is a filled button.
  readonly intent?: Intent | undefined;
  // Momentary and awaiting a response. An impossible action is absent, never greyed, so there is
  // no general disabled prop.
  readonly busy?: boolean | undefined;
  readonly type?: ButtonHTMLAttributes<HTMLButtonElement>['type'];
  readonly onClick?: (() => void)
    | undefined;
  // The one escape from the no-spreading rule: a machine's trigger props must land on the control.
  readonly control?: ButtonHTMLAttributes<HTMLButtonElement> | undefined;
  readonly className?: string | undefined;
  readonly style?: StyleProp;
}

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

export const Button: FC<ButtonProps> = ({
  children,
  variant = 'subtle',
  size = 'md',
  intent = 'default',
  busy = false,
  type = 'button',
  onClick,
  control,
  className,
  style,
  ...rest
}) => {
  const flat = useMaterialTier() === 'flat';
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

  return (
    <button
      type={type}
      data-variant={variant}
      data-size={size}
      data-intent={intent === 'default' ? undefined : intent}
      aria-disabled={ariaAttr(busy)}
      aria-busy={ariaAttr(busy)}
      {...mergeProps({ onClick: busy ? undefined : onClick }, control)}
      {...passthrough(rest)}
      {...rootProps}
    >
      {/* The spinner stands over the label rather than beside it, so the label keeps its space and
          the button is the same width busy as it was idle. */}
      {(busy || spinner.turned) && (
        <span {...spinnerProps}>
          <Spinner />
        </span>
      )}
      <span {...part('burni-button__label', styles.label, busy && styles.busyHidden)}>{children}</span>
    </button>
  );
};
