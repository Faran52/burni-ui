import {
  cx,
  emptyStateStyles as styles,
  part,
  passthrough,
} from '@linteljs/ui';

import type {
  PassthroughProps,
  StyleArg,
  Tone,
} from '@linteljs/ui';
import type { FC, ReactNode } from 'react';

export interface EmptyStateProps extends PassthroughProps {
  readonly title: string;
  // Why it is empty, or what would fill it. Absent prints nothing.
  readonly hint?: string | undefined;
  // Absent draws no medallion. The medallion is 72px and does not resize what it holds, so a mark
  // drawn around 40 fills it.
  readonly icon?: ReactNode | undefined;
  readonly tone?: Tone | undefined;
  readonly className?: string | undefined;
}

const TONE: Readonly<Record<Tone, StyleArg>> = {
  neutral: styles.markNeutral,
  info: undefined,
  success: styles.markSuccess,
  warn: styles.markWarn,
  error: styles.markError,
};

export const EmptyState: FC<EmptyStateProps> = ({
  title,
  hint,
  icon,
  tone = 'info',
  className,
  ...rest
}) => {
  return (
    <div
      data-tone={tone}
      {...passthrough(rest)}
      {...part(cx('lnt-empty-state', className), styles.root)}
    >
      {icon !== undefined && (
        <span
          aria-hidden="true"
          {...part('lnt-empty-state__mark', styles.mark, TONE[tone])}
        >
          {icon}
        </span>
      )}
      <p {...part('lnt-empty-state__title', styles.title)}>{title}</p>
      {hint !== undefined && (
        <p {...part('lnt-empty-state__hint', styles.hint)}>{hint}</p>
      )}
    </div>
  );
};
