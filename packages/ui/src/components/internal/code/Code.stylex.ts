import * as stylex from '@stylexjs/stylex';

// On the well, so its copy button comes up for a pointer or focus anywhere in it.
export const wellMarker = stylex.defineMarker();

// A colour that reads on the well is too faint on a tint, so a marked line has it stronger.
const STRONGER = '82%, var(--lift)';

export const code = stylex.create({
  // The well every other surface in the kit is lighter than, so pasted output reads as a quotation.
  well: {
    backgroundColor: 'var(--sink-deep)',
    borderRadius: 'var(--radius-md)',
    boxShadow: 'var(--sink-edge)',
    overflow: 'hidden',
  },
  // Mixed on the block and taken up by its line, since a property cannot be made from itself.
  mixed: {
    '--burni-code-added': `color-mix(in oklab, var(--ok-text) ${STRONGER})`,
    '--burni-code-class': `color-mix(in oklab, var(--syntax-class) ${STRONGER})`,
    '--burni-code-entity': `color-mix(in oklab, var(--syntax-entity) ${STRONGER})`,
    '--burni-code-property': `color-mix(in oklab, var(--syntax-property) ${STRONGER})`,
    '--burni-code-quiet': `color-mix(in oklab, var(--muted-foreground) ${STRONGER})`,
    '--burni-code-removed': `color-mix(in oklab, var(--destructive-text) ${STRONGER})`,
  },
  marked: {
    '--syntax-class': 'var(--burni-code-class)',
    '--syntax-comment': 'var(--burni-code-quiet)',
    '--syntax-entity': 'var(--burni-code-entity)',
    '--syntax-property': 'var(--burni-code-property)',
    '--syntax-sign': 'var(--burni-code-quiet)',
  },
  added: {
    backgroundColor: 'color-mix(in oklab, var(--ok) 14%, transparent)',
  },
  removed: {
    backgroundColor: 'color-mix(in oklab, var(--destructive) 14%, transparent)',
  },
  addedSign: {
    color: 'var(--burni-code-added)',
  },
  removedSign: {
    color: 'var(--burni-code-removed)',
  },
  text: {
    overscrollBehavior: 'contain',
    paddingBlock: '9px',
    margin: 0,
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    lineHeight: 1.65,
    color: 'var(--foreground-2)',
    borderRadius: 'inherit',
    // Inside the edge: the well clips anything drawn outside it.
    outlineOffset: '-2px',
    // As deep as the padding, so only a line that runs on past the edge is ever in it.
    maskImage: {
      'default': 'linear-gradient(to bottom, transparent, #000 9px calc(100% - 9px), transparent)',
      ':focus-visible': 'none',
    },
  },
  copy: {
    flex: 'none',
    opacity: {
      'default': 0,
      ':has([aria-disabled="true"])': 1,
      [stylex.when.ancestor(':hover', wellMarker)]: 1,
      [stylex.when.ancestor(':focus-within', wellMarker)]: 1,
      '@media (hover: none)': 1,
    },
    transition: {
      'default': 'opacity var(--motion-hover) var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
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
