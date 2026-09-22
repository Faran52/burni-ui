import {
  badgeStyles as styles,
  cx,
  part,
  passthrough,
} from '@linteljs/ui';

import type {
  PassthroughProps,
  StyleArg,
  Tone,
} from '@linteljs/ui';
import type { FC, ReactNode } from 'react';

export interface BadgeProps extends PassthroughProps {
  readonly children: ReactNode;
  readonly tone?: Tone | undefined;
  // The long form of a value the badge had to shorten.
  readonly title?: string | undefined;
  readonly className?: string | undefined;
}

const TONE: Readonly<Record<Tone, StyleArg>> = {
  neutral: undefined,
  info: styles.info,
  success: styles.success,
  warn: styles.warn,
  error: styles.error,
};

export const Badge: FC<BadgeProps> = ({
  children,
  tone = 'neutral',
  title,
  className,
  ...rest
}) => {
  return (
    <span
      title={title}
      data-tone={tone === 'neutral' ? undefined : tone}
      {...passthrough(rest)}
      {...part(cx('lnt-badge', className), styles.root, TONE[tone])}
    >
      {children}
    </span>
  );
};
