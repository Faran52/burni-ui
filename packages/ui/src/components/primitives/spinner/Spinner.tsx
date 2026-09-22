import * as stylex from '@stylexjs/stylex';

import { cx, passthrough } from '@utils/propsUtils.ts';

import { styles } from './Spinner.stylex.ts';

import type { PassthroughProps } from '@types';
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
  const rootProps = stylex.props(
    styles.root,
    size !== undefined && styles[size],
    children !== undefined && styles.hosting,
  );

  return (
    <span
      data-size={size}
      role={label === undefined ? undefined : 'status'}
      aria-label={label}
      aria-hidden={label === undefined || undefined}
      {...passthrough(rest)}
      {...rootProps}
      className={cx('lnt-spinner', rootProps.className, className)}
    >
      {children}
    </span>
  );
};
