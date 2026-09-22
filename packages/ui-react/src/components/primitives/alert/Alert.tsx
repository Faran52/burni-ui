import {
  alertStyles as styles,
  cx,
  part,
  passthrough,
} from '@linteljs/ui';

import { Icon } from '@internal';

import type {
  PassthroughProps,
  StyleArg,
  Tone,
} from '@linteljs/ui';
import type { FC, ReactNode } from 'react';

export interface AlertProps extends PassthroughProps {
  readonly children: ReactNode;
  // Error is something that failed, warn is something to know before acting. Neutral takes no
  // colour and draws no mark.
  readonly tone?: Tone | undefined;
  readonly className?: string | undefined;
}

const TONE: Readonly<Record<Tone, StyleArg>> = {
  neutral: undefined,
  info: styles.info,
  success: styles.success,
  warn: styles.warn,
  error: styles.error,
};

export const Alert: FC<AlertProps> = ({
  children,
  tone = 'error',
  className,
  ...rest
}) => {
  return (
    <p
      data-tone={tone === 'neutral' ? undefined : tone}
      {...passthrough(rest)}
      {...part(cx('lnt-alert', className), styles.root, TONE[tone])}
    >
      {tone !== 'neutral' && (
        <Icon
          name={tone}
          size={13}
          className="lnt-alert__mark"
        />
      )}
      {children}
    </p>
  );
};
