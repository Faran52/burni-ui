import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  base: {
    'margin': 0,
    'fontWeight': 600,
    'letterSpacing': '.07em',
    'textTransform': 'uppercase',
    'color': 'var(--ljd-eyebrow-ink)',
    '--ljd-eyebrow-ink': 'var(--muted-foreground)',
  },
  body: {
    fontSize: 'var(--text-body)',
  },
  figure: {
    fontSize: 'var(--text-figure)',
  },
  info: {
    '--ljd-eyebrow-ink': 'var(--primary-text)',
  },
  success: {
    '--ljd-eyebrow-ink': 'var(--ok)',
  },
  warn: {
    '--ljd-eyebrow-ink': 'var(--warn)',
  },
  error: {
    '--ljd-eyebrow-ink': 'var(--destructive-text)',
  },
});
