import {
  cx,
  eyebrowStyles as styles,
  part,
  passthrough,
} from '@linteljs/design';

import type {
  PassthroughProps,
  StyleArg,
  StyleProp,
  Tone,
} from '@linteljs/design';
import type { FC, ReactNode } from 'react';

// The element is the caller's, the type is not.
export type EyebrowElement = 'h3' | 'h4' | 'p' | 'span' | 'dt';

export type EyebrowSize = 'body' | 'figure';

export interface EyebrowProps extends PassthroughProps {
  readonly children: ReactNode;
  readonly as?: EyebrowElement | undefined;
  readonly size?: EyebrowSize | undefined;
  readonly tone?: Tone | undefined;
  readonly className?: string | undefined;
  readonly style?: StyleProp | undefined;
}

const TONE: Readonly<Record<Tone, StyleArg>> = {
  neutral: undefined,
  info: styles.info,
  success: styles.success,
  warn: styles.warn,
  error: styles.error,
};

export const Eyebrow: FC<EyebrowProps> = ({
  children,
  as: Tag = 'span',
  size = 'body',
  tone = 'neutral',
  className,
  style,
  ...rest
}) => {
  return (
    <Tag
      data-tone={tone === 'neutral' ? undefined : tone}
      {...passthrough(rest)}
      {...part(
        cx('ljd-eyebrow', className),
        styles.base,
        styles[size],
        TONE[tone],
        style,
      )}
    >
      {children}
    </Tag>
  );
};
