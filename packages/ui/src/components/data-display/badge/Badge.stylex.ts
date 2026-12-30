import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // A count or a short literal, so it is mono and tabular: a column of them lines up.
  root: {
    'display': 'inline-flex',
    'gap': '4px',
    'alignItems': 'center',
    'paddingBlock': '2px',
    'paddingInline': '6px',
    'fontFamily': 'var(--font-mono)',
    'fontSize': 'var(--text-figure)',
    'lineHeight': 1,
    'whiteSpace': 'nowrap',
    'fontVariantNumeric': 'tabular-nums',
    'color': 'var(--burni-badge-text)',
    'backgroundColor': 'color-mix(in oklab, var(--burni-badge-ink) 14%, transparent)',
    'borderRadius': 'var(--radius-xs)',
    'transition': {
      'default': 'color var(--motion-hover), background-color var(--motion-hover)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    'transitionTimingFunction': 'var(--motion-ease)',
    '--burni-badge-ink': 'var(--muted-foreground)',
    '--burni-badge-text': 'var(--burni-badge-ink)',
  },
  info: {
    '--burni-badge-ink': 'var(--primary)',
    '--burni-badge-text': 'var(--primary-text)',
  },
  success: {
    '--burni-badge-ink': 'var(--ok)',
    '--burni-badge-text': 'var(--ok-text)',
  },
  warn: {
    '--burni-badge-ink': 'var(--warn)',
  },
  error: {
    '--burni-badge-ink': 'var(--destructive)',
    '--burni-badge-text': 'var(--destructive-text)',
  },
});
