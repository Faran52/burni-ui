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
    'color': 'var(--ljd-badge-text)',
    'backgroundColor': 'color-mix(in oklab, var(--ljd-badge-ink) 14%, transparent)',
    'borderRadius': 'var(--radius-xs)',
    '--ljd-badge-ink': 'var(--muted-foreground)',
    '--ljd-badge-text': 'var(--ljd-badge-ink)',
  },
  info: {
    '--ljd-badge-ink': 'var(--primary)',
    '--ljd-badge-text': 'var(--primary-text)',
  },
  success: {
    '--ljd-badge-ink': 'var(--ok)',
  },
  warn: {
    '--ljd-badge-ink': 'var(--warn)',
  },
  error: {
    '--ljd-badge-ink': 'var(--destructive)',
    '--ljd-badge-text': 'var(--destructive-text)',
  },
});
