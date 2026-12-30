import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // A state, not a badge: no fill and no border, because a row full of pills is a row of noise.
  // Success is silent, so the default tone says only what happened and takes no colour.
  root: {
    display: 'inline-flex',
    gap: '6px',
    alignItems: 'center',
    whiteSpace: 'nowrap',
    transition: {
      'default': 'color var(--motion-hover) var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  icon: {
    display: 'inline-flex',
    flexShrink: 0,
  },
  success: {
    color: 'var(--ok-text)',
  },
  warn: {
    color: 'var(--warn)',
  },
  error: {
    color: 'var(--destructive-text)',
  },
});
