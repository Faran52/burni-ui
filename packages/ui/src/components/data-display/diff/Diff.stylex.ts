import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gap: '16px',
  },
  head: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    paddingBlock: '8px',
    paddingInline: '12px',
    fontSize: 'var(--text-figure)',
    fontVariantNumeric: 'tabular-nums',
    boxShadow: 'inset 0 -1px 0 rgb(var(--veil) / .08)',
  },
  name: {
    minWidth: 0,
    marginInlineEnd: 'auto',
    fontFamily: 'var(--font-mono)',
    fontWeight: 500,
    color: 'var(--foreground)',
    overflowWrap: 'anywhere',
  },
  body: {
    overflow: 'auto',
    paddingBlockStart: 0,
    maskImage: 'none',
  },
  // Old number, new number, sign, text.
  code: {
    display: 'grid',
    gridTemplateColumns: 'auto auto auto 1fr',
    fontFamily: 'inherit',
    fontSize: 'inherit',
  },
  range: {
    gridColumnEnd: '-1',
    gridColumnStart: '1',
    paddingBlock: '5px',
    paddingInline: '12px',
    marginBlockEnd: '4px',
    color: 'var(--muted-foreground)',
    backgroundColor: 'rgb(var(--veil) / .04)',
  },
  rangeNext: {
    marginBlockStart: '6px',
  },
  row: {
    display: 'grid',
    gridColumnEnd: '-1',
    gridColumnStart: '1',
    gridTemplateColumns: 'subgrid',
    paddingInline: '12px',
    // An `ins` is underlined and a `del` struck through by the browser.
    textDecoration: 'none',
  },
  number: {
    paddingInlineEnd: '12px',
    color: 'var(--syntax-comment)',
    textAlign: 'end',
    fontVariantNumeric: 'tabular-nums',
    userSelect: 'none',
  },
  sign: {
    minWidth: '1ch',
    marginInlineEnd: '8px',
    userSelect: 'none',
  },
  text: {
    minHeight: '1lh',
    whiteSpace: 'pre',
  },
  addedCount: {
    color: 'var(--ok-text)',
  },
  removedCount: {
    color: 'var(--destructive-text)',
  },
});
