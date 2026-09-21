import * as stylex from '@stylexjs/stylex';

/**
 * Carried by a data row only. TableBody returns the loading and empty placeholders from their own
 * branches, so they never get this and the `:not(:has(...))` guard the CSS needed disappears with
 * the selector: a row that must not highlight is a row that was never marked.
 */
export const rowMarker = stylex.defineMarker();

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
  sortButton: {
    display: 'inline-flex',
    gap: '5px',
    alignItems: 'center',
    padding: '0',
    font: 'inherit',
    textTransform: 'inherit',
    letterSpacing: 'inherit',
    cursor: 'pointer',
    background: 'none',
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
    width: '11px',
    height: '11px',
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
    position: 'sticky',
    insetInlineStart: '0',
    zIndex: 1,
  },
  frozenHeadZIndex: {
    zIndex: 2,
  },
  cell: {
    backgroundColor: {
      default: null,
      [stylex.when.ancestor(':hover', rowMarker)]: 'var(--accent)',
    },
    paddingBlock: '9px',
    paddingInline: '10px',
    verticalAlign: 'middle',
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
  subject: {
    color: 'var(--foreground)',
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
