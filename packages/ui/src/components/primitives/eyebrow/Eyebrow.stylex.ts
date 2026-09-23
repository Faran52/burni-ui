import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  base: {
    'margin': 0,
    'fontWeight': 600,
    'letterSpacing': '.07em',
    'textTransform': 'uppercase',
    'color': 'var(--lnt-eyebrow-ink)',
    '--lnt-eyebrow-ink': 'var(--muted-foreground)',
  },
  body: {
    fontSize: 'var(--text-body)',
  },
  figure: {
    fontSize: 'var(--text-figure)',
  },
  info: {
    '--lnt-eyebrow-ink': 'var(--primary-text)',
  },
  success: {
    '--lnt-eyebrow-ink': 'var(--ok)',
  },
  warn: {
    '--lnt-eyebrow-ink': 'var(--warn)',
  },
  error: {
    '--lnt-eyebrow-ink': 'var(--destructive-text)',
  },
});
