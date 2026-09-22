import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    overflow: 'hidden',
    backgroundColor: 'var(--code)',
    borderRadius: 'var(--radius-md)',
    boxShadow: 'inset 0 0 0 1px var(--hair)',
  },
  head: {
    display: 'flex',
    alignItems: 'center',
    paddingBlock: '5px',
    paddingInline: '11px',
    fontSize: 'var(--text-eyebrow)',
    fontWeight: 500,
    letterSpacing: '.07em',
    textTransform: 'uppercase',
    color: 'var(--dim)',
    boxShadow: 'inset 0 -1px 0 var(--hair)',
  },
  body: {
    overflow: 'auto',
    overscrollBehavior: 'contain',
    paddingBlock: '10px',
    paddingInline: '11px',
    margin: 0,
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    lineHeight: 1.65,
    color: 'var(--foreground-2)',
  },
  bound: (maxHeight: string) => ({ maxHeight }),
});
