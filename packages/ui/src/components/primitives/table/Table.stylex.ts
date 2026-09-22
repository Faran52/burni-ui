import * as stylex from '@stylexjs/stylex';

export const rowMarker = stylex.defineMarker();

// Carried by the scroll container, which is where the scroll handler writes `data-scrolled`.
export const scrollMarker = stylex.defineMarker();

// A `<tr>` has no animatable height, so one registered number is sprung on the row and the cell
// box, its padding and its rule are all derived from it.
export const vars = stylex.defineVars({
  '--lnt-row-open': stylex.types.number(1),
});

const FROSTED = 'color-mix(in oklab, var(--card) 88%, transparent)';

// The same breath the Loader uses, so a row waiting on a page reads as the same kind of waiting.
const breathe = stylex.keyframes({
  '0%': { opacity: 0.55 },
  '50%': { opacity: 1 },
  '100%': { opacity: 0.55 },
});

const rowIn = stylex.keyframes({
  from: {
    opacity: '0',
    transform: 'translateY(-4px)',
  },
  to: {
    opacity: '1',
    transform: 'none',
  },
});

export const styles = stylex.create({
  scroll: {
    minWidth: '0',
    maxHeight: 'var(--lnt-table-max, none)',
    marginInline: '-4px',
    overflow: 'auto',
  },
  table: {
    width: '100%',
    fontSize: 'var(--text-body)',
    borderSpacing: '0',
    borderCollapse: 'separate',
  },
  fixedLayout: {
    width: 'max-content',
    minWidth: '100%',
    tableLayout: 'fixed',
  },
  foot: {
    display: 'grid',
    paddingBlockStart: '12px',
    marginBlockStart: '2px',
    boxShadow: 'inset 0 1px 0 var(--hair)',
  },
  busyBody: {
    pointerEvents: 'none',
    opacity: '.45',
    transition: 'opacity 220ms',
  },
  headCell: {
    position: 'relative',
    paddingBlock: '7px',
    paddingInline: '10px',
    fontSize: 'var(--text-figure)',
    fontWeight: 500,
    color: 'var(--faint)',
    textAlign: 'start',
    textTransform: 'uppercase',
    letterSpacing: '.06em',
    whiteSpace: 'nowrap',
    boxShadow: 'inset 0 -1px 0 var(--border)',
  },
  headCellSticky: {
    position: 'sticky',
    top: '0',
    zIndex: 1,
  },
  headCellSorted: {
    color: 'var(--foreground-2)',
  },
  // A sticky surface is earned by overlap, not by existing: a head that takes a fill before
  // anything has scrolled under it reads as a patch stuck to a translucent card.
  headCellScrolled: {
    backgroundColor: {
      default: 'transparent',
      [stylex.when.ancestor('[data-scrolled-y]', scrollMarker)]: FROSTED,
    },
    backdropFilter: {
      default: null,
      [stylex.when.ancestor('[data-scrolled-y]', scrollMarker)]: 'blur(10px)',
    },
  },
  loading: {
    float: 'inline-end',
    display: 'inline-flex',
    gap: '7px',
    alignItems: 'center',
    color: 'var(--faint)',
    textTransform: 'none',
    letterSpacing: 'normal',
  },
  sortButton: {
    display: 'inline-flex',
    gap: '5px',
    alignItems: 'center',
    padding: '0',
    font: 'inherit',
    textTransform: 'inherit',
    letterSpacing: 'inherit',
    cursor: 'pointer',
    color: {
      'default': 'inherit',
      ':hover': 'var(--foreground-2)',
    },
    outlineOffset: '3px',
  },
  sortButtonActive: {
    color: 'var(--foreground-2)',
  },
  sortIcon: {
    opacity: '0',
    transition: 'opacity var(--motion-fast)',
  },
  sortIconActive: {
    color: 'var(--primary)',
    opacity: '1',
  },
  sortIconDescending: {
    rotate: '180deg',
  },
  alignEnd: {
    textAlign: 'end',
  },
  fixedCell: {
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  frozenCell: {
    'position': 'sticky',
    'insetInlineStart': '0',
    'zIndex': 1,
    'backgroundColor': {
      default: 'transparent',
      [stylex.when.ancestor('[data-scrolled]', scrollMarker)]: FROSTED,
    },
    'backdropFilter': {
      default: null,
      [stylex.when.ancestor('[data-scrolled]', scrollMarker)]: 'blur(10px)',
    },
    // The seam, and the same rule as the sticky head: it appears once something is under it.
    '::after': {
      backgroundImage: 'linear-gradient(to right, rgb(0 0 0 / .22), transparent)',
      content: '""',
      display: {
        default: 'none',
        [stylex.when.ancestor('[data-scrolled]', scrollMarker)]: 'block',
      },
      insetBlock: 0,
      insetInlineEnd: 0,
      pointerEvents: 'none',
      position: 'absolute',
      translate: '100% 0',
      width: '14px',
    },
  },
  frozenHeadZIndex: {
    zIndex: 2,
  },
  cell: {
    backgroundColor: {
      default: 'transparent',
      [stylex.when.ancestor(':hover', rowMarker)]: 'var(--accent)',
    },
    paddingBlock: '9px',
    paddingInline: '10px',
    verticalAlign: 'middle',
    // Stated, never `normal`.
    lineHeight: '16px',
    color: 'var(--foreground-2)',
    borderBlockEndWidth: '1px',
    borderBlockEndStyle: 'solid',
    borderBlockEndColor: 'var(--hair)',
  },
  cellNoBorder: {
    borderBlockEndWidth: 0,
    borderBlockEndStyle: 'none',
  },
  cellFirst: {
    borderStartStartRadius: {
      default: null,
      [stylex.when.ancestor(':hover', rowMarker)]: 'var(--radius-md)',
    },
    borderEndStartRadius: {
      default: null,
      [stylex.when.ancestor(':hover', rowMarker)]: 'var(--radius-md)',
    },
  },
  cellLast: {
    borderStartEndRadius: {
      default: null,
      [stylex.when.ancestor(':hover', rowMarker)]: 'var(--radius-md)',
    },
    borderEndEndRadius: {
      default: null,
      [stylex.when.ancestor(':hover', rowMarker)]: 'var(--radius-md)',
    },
  },
  childCell: {
    paddingBlock: `calc(9px * ${vars['--lnt-row-open']})`,
    borderBlockEndWidth: `calc(1px * ${vars['--lnt-row-open']})`,
  },
  childBox: {
    display: 'block',
    height: `calc(1lh * ${vars['--lnt-row-open']})`,
    overflow: 'hidden',
    opacity: vars['--lnt-row-open'],
  },
  // Keyed off the attribute rather than a class, because the open animation measures both ends by
  // flipping it and a class it cannot toggle would leave it with one.
  openable: {
    [vars['--lnt-row-open']]: {
      'default': 0,
      ':is([data-open])': 1,
    },
  },
  subjectNested: {
    color: 'var(--foreground-2)',
  },
  twisty: {
    display: 'inline-grid',
    flex: 'none',
    placeItems: 'center',
    width: '16px',
    height: '16px',
    marginInlineStart: '-3px',
    marginInlineEnd: '5px',
    verticalAlign: '-2px',
    color: {
      'default': 'var(--faint)',
      ':hover': 'var(--foreground-2)',
    },
    borderRadius: 'var(--radius-xs)',
    // An explicit base: a rotate transition from the initial `none` cannot interpolate.
    rotate: {
      'default': '0deg',
      ':is([aria-expanded="true"])': '90deg',
    },
    transition: {
      'default': 'rotate var(--motion-fast), color var(--motion-fast)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    outlineOffset: '2px',
  },
  // A leaf still reserves the space, so a child label lines up under its parent rather than
  // shifting left by the width of a control that is not there.
  twistyLeaf: {
    visibility: 'hidden',
  },
  resize: {
    'position': 'absolute',
    'insetBlock': 0,
    'insetInlineEnd': '-5px',
    'zIndex': 3,
    'width': '9px',
    'touchAction': 'none',
    'cursor': 'col-resize',
    '::before': {
      backgroundColor: 'var(--ring)',
      content: '""',
      insetBlock: '4px',
      insetInlineStart: '4px',
      opacity: {
        'default': 0,
        ':hover': 1,
        ':focus-visible': 1,
      },
      position: 'absolute',
      transition: 'opacity var(--motion-fast)',
      width: '1px',
    },
  },
  // The column being dragged keeps its bar after the pointer has left the handle.
  resizeLit: {
    '::before': {
      opacity: 1,
    },
  },
  resizing: {
    cursor: 'col-resize',
    userSelect: 'none',
  },
  // Figures and literals are read character by character, so they take mono and tabular digits.
  // Set on the cell by the column that declared it, rather than by the content a caller renders.
  figure: {
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--muted-foreground)',
    whiteSpace: 'nowrap',
  },
  literal: {
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
  },
  subject: {
    color: 'var(--foreground)',
    // Concentric with the twisty it contains: one step per level, measured from the same edge.
    paddingInlineStart: 'calc(10px + var(--lnt-row-depth, 0) * 17px)',
  },
  empty: {
    paddingBlock: '26px',
    paddingInline: '10px',
    fontSize: 'var(--text-body)',
    color: 'var(--faint)',
    textAlign: 'center',
  },
  firstLoad: {
    paddingBlock: '44px',
    paddingInline: '10px',
  },
  // Not blank: a blank row reads as data that is missing rather than data that is on its way.
  placeholderBar: {
    // A span is inline and ignores a height, which drew the row as nothing at all.
    display: 'block',
    maxWidth: '9rem',
    height: '9px',
    borderRadius: 'var(--radius-xs)',
    backgroundColor: 'var(--accent)',
    animationName: {
      'default': breathe,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: '1.4s',
    animationIterationCount: 'infinite',
  },
  // Holds the height of the rows outside the window. A table row cannot leave the table's layout.
  spacer: {
    padding: 0,
  },
  row: {
    animationName: {
      'default': rowIn,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: '260ms',
    animationTimingFunction: 'var(--motion-ease)',
    animationFillMode: 'backwards',
    animationDelay: 'calc(var(--lnt-row-i, 0) * 28ms)',
  },
});
