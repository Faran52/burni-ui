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
    'color': 'var(--burni-alert-text)',
    'backgroundColor': 'color-mix(in oklab, var(--burni-alert-ink) 12%, transparent)',
    'borderRadius': 'var(--radius-md)',
    'boxShadow': 'inset 0 0 0 1px color-mix(in oklab, var(--burni-alert-ink) 34%, transparent)',
    '--burni-alert-ink': 'var(--muted-foreground)',
    '--burni-alert-text': 'var(--burni-alert-ink)',
  },
  text: {
    minWidth: 0,
    overflowWrap: 'anywhere',
  },
  info: {
    '--burni-alert-ink': 'var(--primary)',
    '--burni-alert-text': 'var(--primary-text)',
  },
  success: {
    '--burni-alert-ink': 'var(--ok)',
    '--burni-alert-text': 'var(--ok-text)',
  },
  warn: {
    '--burni-alert-ink': 'var(--warn)',
  },
  error: {
    '--burni-alert-ink': 'var(--destructive)',
    '--burni-alert-text': 'var(--destructive-text)',
  },
});
