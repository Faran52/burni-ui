import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // A state, not a badge: no fill and no border, because a row full of pills is a row of noise.
  // Success is silent, so the default tone says only what happened and takes no colour.
  root: {
    display: 'inline-flex',
    gap: '6px',
    alignItems: 'baseline',
    transition: {
      'default': 'color var(--motion-hover) var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  // An empty line of its own to stand on, so it keeps to the first one however many follow.
  icon: {
    'display': 'inline-flex',
    'flexShrink': 0,
    'alignItems': 'center',
    '::before': {
      content: '"\\200b"',
    },
  },
  info: {
    color: 'var(--primary-text)',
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
