import * as stylex from '@stylexjs/stylex';

export const rowMarker = stylex.defineMarker();

// Carried by the scroll container, which is where the scroll handler writes `data-scrolled`.
export const scrollMarker = stylex.defineMarker();

// A `<tr>` has no animatable height, so one registered number is sprung on the row and the cell
// box, its padding and its rule are all derived from it.
export const vars = stylex.defineVars({
  '--burni-row-open': stylex.types.number(1),
  // Set per row and per table from JS, so they are declared here rather than written as literals:
  // a dynamic style mangles a bare custom property name and the rule reading it would not match.
  '--burni-table-max': 'none',
  '--burni-row-depth': stylex.types.number(0),
});

const FROSTED = 'color-mix(in oklab, var(--card) 88%, transparent)';
// Light over whatever is behind: an opaque --hair is 1.13:1 on a card and vanishes there.
const RULE = 'rgb(var(--veil) / .08)';

const WASH = 'rgb(var(--veil) / .05)';
// Opaque enough to keep hiding what passes under it, and as light as the wash beside it.
const FROSTED_WASH = 'color-mix(in oklab, color-mix(in oklab, var(--card) 95%, var(--lift)) 88%, transparent)';

const rowIn = stylex.keyframes({
  from: { opacity: '0' },
});

export const styles = stylex.create({
  frame: {
    position: 'relative',
    minWidth: '0',
  },
  busyLoader: {
    position: 'absolute',
    inset: 0,
    display: 'grid',
    placeItems: 'center',
    pointerEvents: 'none',
  },
  scroll: {
    minWidth: '0',
    maxHeight: vars['--burni-table-max'],
    marginInline: '-4px',
    overflow: 'auto',
  },
  table: {
    width: '100%',
    fontSize: 'var(--text-body)',
    borderSpacing: '0',
    borderCollapse: 'separate',
  },
  // Needs the definite width from `table`: under `max-content` the browser sizes columns by content.
  fixedLayout: {
    tableLayout: 'fixed',
  },
  foot: {
    display: 'grid',
    paddingBlockStart: '12px',
    marginBlockStart: '2px',
    boxShadow: `inset 0 1px 0 ${RULE}`,
  },
  body: {
    transition: {
      'default': 'opacity var(--motion-hover) var(--motion-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  busyBody: {
    pointerEvents: 'none',
    opacity: '.45',
  },
  headCell: {
    position: 'relative',
    paddingBlock: '7px',
    paddingInline: '10px',
    fontSize: 'var(--text-figure)',
    fontWeight: 500,
    color: 'var(--muted-foreground)',
    textAlign: 'start',
    textTransform: 'uppercase',
    letterSpacing: '.06em',
    whiteSpace: 'nowrap',
    boxShadow: 'inset 0 -1px 0 var(--border)',
    transition: {
      'default': 'color var(--motion-state), background-color var(--motion-state), backdrop-filter var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  // A sticky surface is earned by overlap, not by existing: a head that takes a fill before
  // anything has scrolled under it reads as a patch stuck to a translucent card.
  headCellSticky: {
    position: 'sticky',
    top: '0',
    zIndex: 1,
    backgroundColor: {
      default: 'transparent',
      [stylex.when.ancestor('[data-scrolled-y]', scrollMarker)]: FROSTED,
    },
    backdropFilter: {
      default: null,
      [stylex.when.ancestor('[data-scrolled-y]', scrollMarker)]: 'blur(10px)',
    },
  },
  headCellSorted: {
    color: 'var(--foreground-2)',
  },
  loading: {
    float: 'inline-end',
    display: 'inline-flex',
    gap: '7px',
    alignItems: 'center',
    color: 'var(--muted-foreground)',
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
    transition: {
      'default': 'color var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    outlineOffset: '3px',
  },
  // The arrow goes inside, so the label ends where the figures under it do.
  sortButtonEnd: {
    flexDirection: 'row-reverse',
    verticalAlign: 'top',
  },
  sortIcon: {
    opacity: '0',
    // An explicit base: a rotate transition from the initial `none` cannot interpolate.
    rotate: '0deg',
    transition: {
      'default': 'opacity var(--motion-state), rotate var(--motion-toggle) var(--motion-toggle-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  sortIconActive: {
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
      [stylex.when.ancestor(':hover', rowMarker)]: FROSTED_WASH,
    },
    'backdropFilter': {
      default: null,
      [stylex.when.ancestor('[data-scrolled]', scrollMarker)]: 'blur(10px)',
    },
    // The seam, and the same rule as the sticky head: it appears once something is under it.
    '::after': {
      backgroundImage: 'linear-gradient(to right, var(--sink-deep), transparent)',
      content: '""',
      insetBlock: 0,
      insetInlineEnd: 0,
      opacity: {
        default: 0,
        [stylex.when.ancestor('[data-scrolled]', scrollMarker)]: 1,
      },
      pointerEvents: 'none',
      position: 'absolute',
      transition: {
        'default': 'opacity var(--motion-state)',
        '@media (prefers-reduced-motion: reduce)': 'none',
      },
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
      [stylex.when.ancestor(':hover', rowMarker)]: WASH,
    },
    transitionProperty: 'background-color, backdrop-filter, border-radius',
    transitionDuration: {
      'default': 'var(--motion-fast)',
      '@media (prefers-reduced-motion: reduce)': '0s',
    },
    transitionTimingFunction: 'var(--motion-ease)',
    paddingBlock: '9px',
    paddingInline: '10px',
    verticalAlign: 'middle',
    // Stated, never `normal`.
    lineHeight: '16px',
    color: 'var(--foreground-2)',
    borderBlockEndWidth: '1px',
    borderBlockEndStyle: 'solid',
    borderBlockEndColor: RULE,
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
    paddingBlock: `calc(9px * ${vars['--burni-row-open']})`,
    borderBlockEndWidth: `calc(1px * ${vars['--burni-row-open']})`,
  },
  childBox: {
    display: 'block',
    height: `calc(1lh * ${vars['--burni-row-open']})`,
    overflow: 'hidden',
    opacity: vars['--burni-row-open'],
  },
  // Keyed off the attribute rather than a class, because the open animation measures both ends by
  // flipping it and a class it cannot toggle would leave it with one.
  openable: {
    [vars['--burni-row-open']]: {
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
  // The chevron inside is mirrored, so down is the other way round.
  twistyRtl: {
    rotate: {
      'default': '0deg',
      ':is([aria-expanded="true"])': '-90deg',
    },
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
    paddingInlineStart: `calc(10px + ${vars['--burni-row-depth']} * 17px)`,
  },
  empty: {
    paddingBlock: '26px',
    paddingInline: '10px',
    fontSize: 'var(--text-body)',
    color: 'var(--muted-foreground)',
    textAlign: 'center',
  },
  firstLoad: {
    paddingBlock: '44px',
    paddingInline: '10px',
  },
  // Inside the cell, never on it: a td given a display stops being a cell and ignores colSpan.
  more: {
    display: 'flex',
    gap: '7px',
    justifyContent: 'center',
    alignItems: 'center',
    color: 'var(--muted-foreground)',
  },
  // A block ignores text-align, so a bar standing in for a figure has to be pushed to the edge
  // the figure would have sat on.
  pendingEnd: {
    marginInlineStart: 'auto',
  },
  // Holds the height of the rows outside the window. A table row cannot leave the table's layout.
  tableMax: (value: string) => ({
    [vars['--burni-table-max']]: value,
  }),
  rowDepth: (depth: number) => ({
    [vars['--burni-row-depth']]: depth,
  }),
  spacerHeight: (height: number) => ({
    height: `${String(height)}px`,
  }),
  spacer: {
    padding: 0,
  },
  row: {},
  rowEnter: {
    animationName: {
      'default': rowIn,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: 'var(--motion-hover)',
    animationTimingFunction: 'var(--motion-ease)',
  },
});
