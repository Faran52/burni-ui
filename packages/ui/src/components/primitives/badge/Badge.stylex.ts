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
    'color': 'var(--lnt-badge-text)',
    'backgroundColor': 'color-mix(in oklab, var(--lnt-badge-ink) 14%, transparent)',
    'borderRadius': 'var(--radius-xs)',
    '--lnt-badge-ink': 'var(--muted-foreground)',
    '--lnt-badge-text': 'var(--lnt-badge-ink)',
  },
  info: {
    '--lnt-badge-ink': 'var(--primary)',
    '--lnt-badge-text': 'var(--primary-text)',
  },
  success: {
    '--lnt-badge-ink': 'var(--ok)',
  },
  warn: {
    '--lnt-badge-ink': 'var(--warn)',
  },
  error: {
    '--lnt-badge-ink': 'var(--destructive)',
    '--lnt-badge-text': 'var(--destructive-text)',
  },
});
