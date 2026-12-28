import {
  ariaAttr,
  cx,
  part,
  passthrough,
  spinnerStyles as styles,
} from '@linteljs/design';

import type { PassthroughProps } from '@linteljs/design';
import type { FC, ReactNode } from 'react';

export type SpinnerSize = 'sm' | 'md' | 'lg' | 'xl';

export interface SpinnerProps extends PassthroughProps {
  // A glyph centred in the ring. The ring reads as a spinner without one.
  readonly children?: ReactNode | undefined;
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
  return (
    <span
      data-size={size}
      role={label === undefined ? undefined : 'status'}
      aria-label={label}
      aria-hidden={ariaAttr(label === undefined)}
      {...passthrough(rest)}
      {...part(
        cx('ljd-spinner', className),
        styles.root,
        size !== undefined && styles[size],
        children !== undefined && styles.hosting,
      )}
    >
      {children}
    </span>
  );
};
