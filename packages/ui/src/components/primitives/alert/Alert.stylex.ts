import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // One ink drives the wash and the ring, and the text too unless the tone names a text colour.
  root: {
    'display': 'flex',
    'gap': '8px',
    'alignItems': 'center',
    'paddingBlock': '7px',
    'paddingInline': '10px',
    'margin': 0,
    'fontSize': 'var(--text-body)',
    'lineHeight': 1.5,
    'color': 'var(--ljd-alert-text)',
    'backgroundColor': 'color-mix(in oklab, var(--ljd-alert-ink) 12%, transparent)',
    'borderRadius': 'var(--radius-md)',
    'boxShadow': 'inset 0 0 0 1px color-mix(in oklab, var(--ljd-alert-ink) 34%, transparent)',
    '--ljd-alert-ink': 'var(--muted-foreground)',
    '--ljd-alert-text': 'var(--ljd-alert-ink)',
  },
  info: {
    '--ljd-alert-ink': 'var(--primary)',
    '--ljd-alert-text': 'var(--primary-text)',
  },
  success: {
    '--ljd-alert-ink': 'var(--ok)',
  },
  warn: {
    '--ljd-alert-ink': 'var(--warn)',
  },
  error: {
    '--ljd-alert-ink': 'var(--destructive)',
    '--ljd-alert-text': 'var(--destructive-text)',
  },
});
