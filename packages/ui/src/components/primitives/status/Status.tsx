import * as stylex from '@stylexjs/stylex';

import { cx, passthrough } from '@utils/propsUtils.ts';

import { styles } from './Status.stylex.ts';

import type { PassthroughProps, Tone } from '@types';
import type { FC, ReactNode } from 'react';

export interface StatusProps extends PassthroughProps {
  readonly children: ReactNode;
  // Default takes no colour at all. Success is silence, so colouring it spends the one thing the
  // interface has to say something is wrong.
  readonly tone?: Tone | undefined;
  // A leading mark. Absent prints nothing, which is the usual case.
  readonly icon?: ReactNode | undefined;
  readonly className?: string | undefined;
}

const TONE = {
  default: undefined,
  success: styles.success,
  warn: styles.warn,
  error: styles.error,
} as const;

export const Status: FC<StatusProps> = ({
  children,
  tone = 'default',
  icon,
  className,
  ...rest
}) => {
  const rootProps = stylex.props(styles.root, TONE[tone]);

  return (
    <span
      data-tone={tone === 'default' ? undefined : tone}
      {...passthrough(rest)}
      {...rootProps}
      className={cx('lnt-status', rootProps.className, className)}
    >
      {icon}
      {children}
    </span>
  );
};
