import {
  cx,
  part,
  passthrough,
  type PassthroughProps,
  statusStyles as styles,
  type Tone,
} from '@burni-ui/design';

import type { FC, ReactNode } from 'react';

export interface StatusProps extends PassthroughProps {
  readonly children: ReactNode;
  // Default takes no colour at all. Success is silence, so colouring it spends the one thing the
  // interface has to say something is wrong.
  readonly tone?: Tone | undefined;
  // A leading mark. Absent prints nothing, which is the usual case.
  readonly icon?: ReactNode;
  readonly className?: string | undefined;
}

const TONE = {
  neutral: undefined,
  info: styles.info,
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
  const rootProps = part(cx('burni-status', className), styles.root, TONE[tone]);

  return (
    <span
      data-tone={tone === 'neutral' ? undefined : tone}
      {...passthrough(rest)}
      {...rootProps}
    >
      {icon !== undefined && (
        <span {...part('burni-status__icon', styles.icon)}>{icon}</span>
      )}
      {children}
    </span>
  );
};
