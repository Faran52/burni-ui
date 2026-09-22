import * as stylex from '@stylexjs/stylex';

export const code = stylex.create({
  // The well every other surface in the kit is lighter than, so pasted output reads as a quotation.
  well: {
    backgroundColor: 'var(--sink-deep)',
    borderRadius: 'var(--radius-md)',
    boxShadow: 'var(--sink-edge)',
  },
  text: {
    overscrollBehavior: 'contain',
    margin: 0,
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    lineHeight: 1.65,
    color: 'var(--foreground-2)',
  },
});

export const syntax = stylex.create({
  keyword: {
    color: 'var(--syntax-keyword)',
  },
  class: {
    color: 'var(--syntax-class)',
  },
  property: {
    color: 'var(--syntax-property)',
  },
  entity: {
    color: 'var(--syntax-entity)',
  },
  string: {
    color: 'var(--syntax-string)',
  },
  sign: {
    color: 'var(--syntax-sign)',
  },
  comment: {
    color: 'var(--syntax-comment)',
    fontStyle: 'italic',
  },
});
