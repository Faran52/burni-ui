import * as stylex from '@stylexjs/stylex';

// A colour that reads on the well is too faint on a tint, so a marked line has it stronger.
const STRONGER = '82%, var(--lift)';

export const styles = stylex.create({
  // Mixed here and taken up by the line, since a property cannot be made from itself.
  root: {
    '--burni-diff-class': `color-mix(in oklab, var(--syntax-class) ${STRONGER})`,
    '--burni-diff-entity': `color-mix(in oklab, var(--syntax-entity) ${STRONGER})`,
    '--burni-diff-property': `color-mix(in oklab, var(--syntax-property) ${STRONGER})`,
    '--burni-diff-quiet': `color-mix(in oklab, var(--muted-foreground) ${STRONGER})`,
    'display': 'grid',
    'gridTemplateColumns': 'minmax(0, 1fr)',
    'gap': '16px',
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
  marked: {
    '--syntax-class': 'var(--burni-diff-class)',
    '--syntax-comment': 'var(--burni-diff-quiet)',
    '--syntax-entity': 'var(--burni-diff-entity)',
    '--syntax-property': 'var(--burni-diff-property)',
    '--syntax-sign': 'var(--burni-diff-quiet)',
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
    color: `color-mix(in oklab, var(--destructive-text) ${STRONGER})`,
  },
});
