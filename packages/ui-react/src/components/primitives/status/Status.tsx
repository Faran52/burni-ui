import {
  cx,
  part,
  passthrough,
  statusStyles as styles,
} from '@linteljs/design';

import type { PassthroughProps, Tone } from '@linteljs/design';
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
  neutral: undefined,
  info: undefined,
  success: styles.success,
  warn: styles.warn,
  error: styles.error,
} as const;

export const Status: FC<StatusProps> = ({
  children,
  tone = 'neutral',
  icon,
  className,
  ...rest
}) => {
  return (
    <span
      data-tone={tone === 'neutral' ? undefined : tone}
      {...passthrough(rest)}
      {...part(cx('ljd-status', className), styles.root, TONE[tone])}
    >
      {icon}
      {children}
    </span>
  );
};
