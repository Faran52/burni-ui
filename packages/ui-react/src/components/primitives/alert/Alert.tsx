import {
  alertStyles as styles,
  cx,
  part,
  passthrough,
  type PassthroughProps,
  type StyleArg,
  type Tone,
} from '@burni-ui/design';
import { Icon } from '@internal';

import type { FC, ReactNode } from 'react';

export interface AlertProps extends PassthroughProps {
  readonly children: ReactNode;
  // Error is something that failed, warn is something to know before acting.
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
  const rootProps = part(cx('burni-alert', className), styles.root, TONE[tone]);

  return (
    <p
      data-tone={tone === 'neutral' ? undefined : tone}
      {...passthrough(rest)}
      {...rootProps}
    >
      {tone !== 'neutral' && (
        <span {...part('burni-alert__mark', styles.mark)}>
          <Icon name={tone} size={14} />
        </span>
      )}
      <span {...part('burni-alert__text', styles.text)}>{children}</span>
    </p>
  );
};
