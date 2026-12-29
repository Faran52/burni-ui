import * as stylex from '@stylexjs/stylex';

export const contentSurface = stylex.create({
  // Tone rides two custom properties, so one value composites over the glass and over the flat fill.
  base: {
    backgroundColor: {
      'default': 'color-mix(in oklab, var(--burni-surface-tint, var(--card)) var(--card-frost, 62%), transparent)',
      '@media (prefers-reduced-transparency: reduce)': 'var(--burni-surface-tint, var(--card))',
    },
    boxShadow: 'var(--shadow-card), inset 0 0 0 1px var(--burni-surface-ring, transparent)',
    backdropFilter: {
      'default': 'blur(var(--card-blur, 22px)) saturate(190%)',
      '@media (prefers-reduced-transparency: reduce)': 'none',
    },
  },
  flat: {
    backgroundColor: 'var(--burni-surface-tint, var(--muted))',
    boxShadow: 'inset 0 0 0 1px var(--burni-surface-ring, var(--border))',
    backdropFilter: 'none',
  },
  warn: {
    '--burni-surface-tint': 'color-mix(in oklab, var(--warn) 7%, var(--muted))',
    '--burni-surface-ring': 'color-mix(in oklab, var(--warn) 40%, transparent)',
  },
  error: {
    '--burni-surface-tint': 'color-mix(in oklab, var(--destructive) 7%, var(--muted))',
    '--burni-surface-ring': 'color-mix(in oklab, var(--destructive) 40%, transparent)',
  },
  inkWarn: {
    color: 'var(--warn)',
  },
  inkError: {
    color: 'var(--destructive)',
  },
});
