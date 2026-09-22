import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // The well every other surface in the kit is lighter than, so pasted output reads as a quotation.
  root: {
    overflowX: 'auto',
    overscrollBehavior: 'contain',
    paddingBlock: '9px',
    paddingInline: '11px',
    margin: 0,
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    lineHeight: 1.65,
    color: 'var(--foreground-2)',
    backgroundColor: 'var(--code)',
    borderRadius: 'var(--radius-md)',
  },
});
