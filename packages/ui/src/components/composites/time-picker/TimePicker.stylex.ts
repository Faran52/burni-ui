import * as stylex from '@stylexjs/stylex';

// On the list, so the row the arrow keys start from can see that the keyboard is in it.
export const listMarker = stylex.defineMarker();

export const styles = stylex.create({
  panel: {
    display: {
      'default': 'grid',
      ':is([hidden])': 'none',
    },
    paddingBlock: '6px',
    paddingInline: '8px',
    borderRadius: 'var(--radius-lg)',
    outlineStyle: 'none',
  },
  columns: {
    display: 'flex',
    gap: '4px',
    justifyContent: 'center',
    height: '200px',
  },
  // The list fades at its ends and would take its own ring with it, so the column draws that.
  column: {
    containerType: 'size',
    width: '48px',
    height: '100%',
    borderRadius: 'var(--radius-md)',
    outlineColor: 'color-mix(in oklab, var(--ring) 75%, transparent)',
    outlineStyle: {
      'default': 'none',
      ':has(:focus-visible)': 'solid',
    },
    outlineWidth: '2px',
    outlineOffset: '-2px',
  },
  list: {
    position: 'relative',
    display: 'grid',
    height: '100%',
    paddingBlock: 'calc(50cqh - 14px)',
    paddingInline: '4px',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    scrollbarWidth: 'none',
    outlineStyle: 'none',
    maskImage: 'linear-gradient(transparent, black 24px, black calc(100% - 24px), transparent)',
  },
  row: {
    display: 'grid',
    placeItems: 'center',
    height: '28px',
    fontSize: 'var(--text-body)',
    fontVariantNumeric: 'tabular-nums',
    color: {
      'default': 'var(--foreground-2)',
      ':hover': 'var(--foreground)',
    },
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    userSelect: 'none',
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'var(--accent)',
    },
    borderRadius: 'var(--radius-md)',
    scale: {
      'default': null,
      ':active': 0.96,
    },
    transition: {
      'default': `color var(--motion-state),
        background-color var(--motion-state),
        scale var(--motion-state)`,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    WebkitTapHighlightColor: 'transparent',
  },
  rowCurrent: {
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'var(--accent)',
      [stylex.when.ancestor(':focus-visible', listMarker)]: 'var(--accent)',
    },
  },
  rowBarred: {
    color: 'var(--faint)',
    cursor: 'default',
    backgroundColor: 'transparent',
    scale: null,
  },
  rowChosen: {
    fontWeight: 600,
    color: 'var(--primary-foreground)',
    backgroundColor: 'var(--primary)',
    borderRadius: '999px',
  },
});
