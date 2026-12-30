import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  base: {
    'margin': 0,
    'fontWeight': 600,
    'letterSpacing': '.07em',
    'textTransform': 'uppercase',
    'overflowWrap': 'break-word',
    'color': 'var(--burni-eyebrow-ink)',
    '--burni-eyebrow-ink': 'var(--muted-foreground)',
  },
  body: {
    fontSize: 'var(--text-body)',
  },
  figure: {
    fontSize: 'var(--text-figure)',
  },
  info: {
    '--burni-eyebrow-ink': 'var(--primary-text)',
  },
  success: {
    '--burni-eyebrow-ink': 'var(--ok-text)',
  },
  warn: {
    '--burni-eyebrow-ink': 'var(--warn)',
  },
  error: {
    '--burni-eyebrow-ink': 'var(--destructive-text)',
  },
});
