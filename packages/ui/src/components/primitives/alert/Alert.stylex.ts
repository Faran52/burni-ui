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
    'color': 'var(--lnt-alert-text)',
    'backgroundColor': 'color-mix(in oklab, var(--lnt-alert-ink) 12%, transparent)',
    'borderRadius': 'var(--radius-md)',
    'boxShadow': 'inset 0 0 0 1px color-mix(in oklab, var(--lnt-alert-ink) 34%, transparent)',
    '--lnt-alert-ink': 'var(--muted-foreground)',
    '--lnt-alert-text': 'var(--lnt-alert-ink)',
  },
  info: {
    '--lnt-alert-ink': 'var(--primary)',
    '--lnt-alert-text': 'var(--primary-text)',
  },
  success: {
    '--lnt-alert-ink': 'var(--ok)',
  },
  warn: {
    '--lnt-alert-ink': 'var(--warn)',
  },
  error: {
    '--lnt-alert-ink': 'var(--destructive)',
    '--lnt-alert-text': 'var(--destructive-text)',
  },
});
