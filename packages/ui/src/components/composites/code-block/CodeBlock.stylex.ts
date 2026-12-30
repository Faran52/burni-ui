import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    position: 'relative',
  },
  head: {
    display: 'flex',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBlock: '4px',
    paddingInlineStart: '12px',
    paddingInlineEnd: '4px',
    boxShadow: 'inset 0 -1px 0 rgb(var(--veil) / .08)',
  },
  // With no language to say there is no strip, and the button lies over the end of the first line.
  headBare: {
    position: 'absolute',
    top: '4px',
    // Code runs left to right whatever the page does.
    right: '4px',
    zIndex: 1,
    padding: 0,
    boxShadow: 'none',
  },
  copyBare: {
    backgroundColor: 'var(--muted)',
    borderRadius: 'var(--radius-sm)',
  },
  language: {
    marginInlineEnd: 'auto',
    fontSize: 'var(--text-eyebrow)',
    fontWeight: 500,
    letterSpacing: '.07em',
    textTransform: 'uppercase',
    color: 'var(--muted-foreground)',
  },
  body: {
    overflow: 'auto',
  },
  bound: (maxHeight: string) => ({ maxHeight }),
  // Gutter, sign, text. A column nobody draws into collapses to nothing.
  code: {
    display: 'grid',
    gridTemplateColumns: 'auto auto 1fr',
    minWidth: 'max-content',
    fontFamily: 'inherit',
    fontSize: 'inherit',
  },
  // Subgrid, so every gutter is as wide as the widest number and a tint runs edge to edge.
  line: {
    display: 'grid',
    gridColumnEnd: '-1',
    gridColumnStart: '1',
    gridTemplateColumns: 'subgrid',
    paddingInline: '12px',
  },
  // Scrolled to its end, a long line comes clear of the button.
  lineBare: {
    paddingInlineEnd: '40px',
  },
  number: {
    gridColumn: '1',
    paddingInlineEnd: '14px',
    color: 'var(--syntax-comment)',
    textAlign: 'end',
    fontVariantNumeric: 'tabular-nums',
    userSelect: 'none',
  },
  diffSign: {
    gridColumn: '2',
    paddingInlineEnd: '8px',
    color: 'var(--faint)',
    userSelect: 'none',
  },
  text: {
    gridColumn: '3',
    minHeight: '1lh',
    whiteSpace: 'pre',
  },
  highlighted: {
    backgroundColor: 'rgb(var(--veil) / .06)',
  },
  added: {
    backgroundColor: 'color-mix(in oklab, var(--ok) 14%, transparent)',
  },
  removed: {
    backgroundColor: 'color-mix(in oklab, var(--destructive) 14%, transparent)',
  },
  addedSign: {
    color: 'var(--ok-text)',
  },
  removedSign: {
    color: 'var(--destructive-text)',
  },
});
