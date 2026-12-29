import {
  ariaAttr,
  cx,
  part,
  passthrough,
  type PassthroughProps,
  spinnerStyles as styles,
} from '@burni-ui/design';

import type { FC, ReactNode } from 'react';

export type SpinnerSize = 'sm' | 'md' | 'lg' | 'xl';

export interface SpinnerProps extends PassthroughProps {
  // A glyph centred in the ring. The ring reads as a spinner without one.
  readonly children?: ReactNode;
  // Omit it inside a control and the control decides.
  readonly size?: SpinnerSize | undefined;
  // Only when it stands alone. Beside a word that already says it, the spinner is decorative.
  readonly label?: string | undefined;
  readonly className?: string | undefined;
}

export const Spinner: FC<SpinnerProps> = ({
  children,
  size,
  label,
  className,
  ...rest
}) => {
  const rootProps = part(
    cx('burni-spinner', className),
    styles.root,
    size !== undefined && styles[size],
    children !== undefined && styles.hosting,
  );

  return (
    <span
      data-size={size}
      role={label === undefined ? undefined : 'status'}
      aria-label={label}
      aria-hidden={ariaAttr(label === undefined)}
      {...passthrough(rest)}
      {...rootProps}
    >
      <svg aria-hidden="true" {...part('burni-spinner__ring', styles.ring)}>
        <circle
          cx="50%"
          cy="50%"
          r="50%"
          {...part('burni-spinner__groove', styles.groove)}
        />
        <circle
          cx="50%"
          cy="50%"
          r="50%"
          pathLength={100}
          {...part('burni-spinner__arc', styles.arc)}
        />
      </svg>
      {children}
    </span>
  );
};
