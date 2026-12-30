import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // One ink drives the wash, the ring and the mark. The words keep the ink of the page.
  root: {
    'display': 'flex',
    'gap': '8px',
    'alignItems': 'baseline',
    'paddingBlock': '8px',
    'paddingInline': '12px',
    'margin': 0,
    'fontSize': 'var(--text-body)',
    'lineHeight': 1.5,
    'color': 'var(--burni-alert-text)',
    'backgroundColor': 'color-mix(in oklab, var(--burni-alert-ink) 9%, transparent)',
    'borderRadius': 'var(--radius-md)',
    'boxShadow': 'inset 0 0 0 1px color-mix(in oklab, var(--burni-alert-ink) 20%, transparent)',
    'transition': {
      'default': 'color var(--motion-hover), background-color var(--motion-hover), box-shadow var(--motion-hover)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    'transitionTimingFunction': 'var(--motion-ease)',
    '--burni-alert-ink': 'var(--muted-foreground)',
    '--burni-alert-text': 'var(--burni-alert-ink)',
  },
  // An empty line of its own to stand on, so it keeps to the first one however many follow.
  mark: {
    'display': 'flex',
    'flex': 'none',
    'alignItems': 'center',
    '::before': {
      content: '"\\200b"',
    },
  },
  // The action keeps beside the message until that would leave it too narrow to read.
  content: {
    display: 'flex',
    flex: '1',
    flexWrap: 'wrap',
    columnGap: '12px',
    rowGap: '8px',
    alignItems: 'center',
    minWidth: 0,
  },
  body: {
    display: 'grid',
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: '200px',
    gap: '1px',
    minWidth: 0,
  },
  title: {
    margin: 0,
    fontWeight: 600,
    color: 'var(--foreground)',
    overflowWrap: 'anywhere',
  },
  action: {
    display: 'flex',
    flex: 'none',
    gap: '6px',
    maxWidth: '100%',
  },
  // The button reaches into the padding, so it stands as far from the top as from the side.
  close: {
    marginBlock: '-6px',
    marginInlineEnd: '-9px',
  },
  text: {
    minWidth: 0,
    color: 'var(--foreground-2)',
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
