import {
  contentSurface,
  cx,
  emptyStateStyles as styles,
  part,
  passthrough,
} from '@linteljs/design';

import { useMaterialTier } from '@primitives/material/Material.tsx';

import type {
  PassthroughProps,
  StyleArg,
  Tone,
} from '@linteljs/design';
import type { FC, ReactNode } from 'react';

// Neutral takes no colour. There is no success tone, and info would be the accent carrying meaning.
export type EmptyTone = Extract<Tone, 'neutral' | 'warn' | 'error'>;

export interface EmptyStateProps extends PassthroughProps {
  readonly title: string;
  // Why it is empty, or what would fill it.
  readonly hint?: string | undefined;
  // The tile is 72px and does not resize what it holds, so a mark drawn around 40 fills it.
  readonly icon?: ReactNode | undefined;
  readonly tone?: EmptyTone | undefined;
  readonly className?: string | undefined;
}

const SURFACE: Readonly<Record<EmptyTone, StyleArg>> = {
  neutral: undefined,
  warn: contentSurface.warn,
  error: contentSurface.error,
};

const INK: Readonly<Record<EmptyTone, StyleArg>> = {
  neutral: undefined,
  warn: contentSurface.inkWarn,
  error: contentSurface.inkError,
};

export const EmptyState: FC<EmptyStateProps> = ({
  title,
  hint,
  icon,
  tone = 'neutral',
  className,
  ...rest
}) => {
  const flat = useMaterialTier() === 'flat';

  return (
    <div
      data-tone={tone === 'neutral' ? undefined : tone}
      {...passthrough(rest)}
      {...part(cx('ljd-empty-state', className), styles.root)}
    >
      {icon !== undefined && (
        <span
          aria-hidden="true"
          {...part(
            'ljd-empty-state__mark',
            contentSurface.base,
            flat && contentSurface.flat,
            SURFACE[tone],
            styles.mark,
            INK[tone],
          )}
        >
          {icon}
        </span>
      )}
      <p {...part('ljd-empty-state__title', styles.title)}>{title}</p>
      {hint !== undefined && (
        <p {...part('ljd-empty-state__hint', styles.hint)}>{hint}</p>
      )}
    </div>
  );
};
