import * as stylex from '@stylexjs/stylex';

const RULE = 'rgb(var(--veil) / .08)';

export const styles = stylex.create({
  root: {
    minWidth: 0,
    fontSize: 'var(--text-value)',
    lineHeight: 1.6,
    overflowWrap: 'break-word',
    color: 'var(--foreground-2)',
  },
  block: {
    marginBlockEnd: 0,
    marginBlockStart: {
      'default': '12px',
      ':first-child': 0,
    },
    marginInline: 0,
  },
  heading: {
    marginBlockStart: {
      'default': '24px',
      ':first-child': 0,
    },
    // Taken off the space above what follows, which belongs to the heading.
    marginBlockEnd: '-4px',
    marginInline: 0,
    fontSize: 'var(--text-value)',
    fontWeight: 600,
    lineHeight: 1.3,
    textWrap: 'balance',
    color: 'var(--foreground)',
  },
  first: {
    fontSize: '1.25rem',
  },
  second: {
    fontSize: 'var(--text-metric)',
  },
  quiet: {
    fontSize: 'var(--text-ui)',
    color: 'var(--muted-foreground)',
  },
  strong: {
    fontWeight: 600,
    color: 'var(--foreground)',
  },
  gone: {
    color: 'var(--muted-foreground)',
  },
  link: {
    color: 'var(--primary-text)',
    textDecorationLine: 'underline',
    textUnderlineOffset: '3px',
    borderRadius: '2px',
    outlineOffset: '2px',
  },
  list: {
    paddingBlock: 0,
    paddingInlineStart: '22px',
  },
  bullets: {
    listStyleType: 'disc',
  },
  numbers: {
    listStyleType: 'decimal',
  },
  item: {
    'marginBlockStart': {
      'default': '4px',
      ':first-child': 0,
    },
    '::marker': {
      color: 'var(--muted-foreground)',
    },
  },
  // Its box stands where the bullet would.
  task: {
    listStyleType: 'none',
  },
  check: {
    width: '13px',
    height: '13px',
    marginBlock: 0,
    marginInlineEnd: '6px',
    marginInlineStart: '-19px',
    accentColor: 'var(--primary)',
    verticalAlign: '-1px',
  },
  quote: {
    paddingInlineStart: '14px',
    color: 'var(--muted-foreground)',
    borderInlineStartWidth: '2px',
    borderInlineStartStyle: 'solid',
    borderInlineStartColor: 'var(--border)',
  },
  code: {
    paddingBlock: '1px',
    paddingInline: '5px',
    fontFamily: 'var(--font-mono)',
    fontSize: '.86em',
    color: 'var(--foreground)',
    backgroundColor: RULE,
    borderRadius: 'var(--radius-xs)',
  },
  key: {
    paddingBlock: '1px',
    paddingInline: '6px',
    fontFamily: 'inherit',
    fontSize: '.86em',
    color: 'var(--foreground)',
    backgroundColor: 'var(--muted)',
    borderRadius: 'var(--radius-xs)',
    boxShadow: 'var(--hairline)',
  },
  pre: {
    paddingInline: '12px',
    overflow: 'auto',
  },
  scroll: {
    overflow: 'auto',
    outlineOffset: '-2px',
  },
  table: {
    width: '100%',
    fontSize: 'var(--text-ui)',
    // A column sized to a broken word is one letter wide.
    overflowWrap: 'normal',
    borderCollapse: 'separate',
    borderSpacing: 0,
  },
  headCell: {
    paddingBlock: '7px',
    paddingInline: '10px',
    fontWeight: 500,
    color: 'var(--muted-foreground)',
    textAlign: 'start',
    borderBlockEndWidth: '1px',
    borderBlockEndStyle: 'solid',
    borderBlockEndColor: 'var(--border)',
  },
  cell: {
    paddingBlock: '8px',
    paddingInline: '10px',
    fontVariantNumeric: 'tabular-nums',
    borderBlockEndWidth: '1px',
    borderBlockEndStyle: 'solid',
    borderBlockEndColor: RULE,
  },
  rule: {
    height: '1px',
    marginBlockStart: '24px',
    marginBlockEnd: '12px',
    marginInline: 0,
    backgroundColor: 'var(--border)',
    borderWidth: 0,
    borderStyle: 'none',
  },
  image: {
    maxWidth: '100%',
    height: 'auto',
    borderRadius: 'var(--radius-md)',
  },
  notes: {
    paddingBlockStart: '12px',
    marginBlockStart: '24px',
    fontSize: 'var(--text-ui)',
    color: 'var(--muted-foreground)',
    borderBlockStartWidth: '1px',
    borderBlockStartStyle: 'solid',
    borderBlockStartColor: 'var(--border)',
  },
});
