import {
  badgeStyles as styles,
  cx,
  part,
  passthrough,
  type PassthroughProps,
  type StyleArg,
  type Tone,
} from '@burni-ui/design';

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
  const rootProps = part(cx('burni-badge', className), styles.root, TONE[tone]);

  return (
    <span
      title={title}
      data-tone={tone === 'neutral' ? undefined : tone}
      {...passthrough(rest)}
      {...rootProps}
    >
      {children}
    </span>
  );
};
