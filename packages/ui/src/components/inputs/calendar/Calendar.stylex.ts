import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    display: 'grid',
    gap: '8px',
    width: 'fit-content',
    outlineWidth: 0,
    outlineStyle: 'none',
    transition: {
      'default': 'opacity var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  disabled: {
    pointerEvents: 'none',
    opacity: 'var(--field-fade, .5)',
  },
  header: {
    display: 'flex',
    gap: '2px',
    alignItems: 'center',
    height: '28px',
  },
  title: {
    paddingInline: '8px',
    marginInlineEnd: 'auto',
    fontSize: 'var(--text-ui)',
    fontWeight: 600,
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--foreground)',
  },
  // The name starts where the cells do, and the wash of the button reaches past it.
  titlePressable: {
    gap: '4px',
    paddingInlineStart: '8px',
    paddingInlineEnd: '6px',
  },
  chevron: {
    color: 'var(--muted-foreground)',
    transition: {
      'default': 'rotate var(--motion-toggle) var(--motion-toggle-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  chevronTurned: {
    rotate: '180deg',
  },
  step: {
    width: '28px',
    paddingInline: 0,
  },
  stepSpent: {
    pointerEvents: 'none',
  },
  stepMark: {
    transition: {
      'default': 'opacity var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  stepMarkSpent: {
    opacity: 0.4,
  },
  names: {
    position: 'relative',
    display: 'inline-block',
    whiteSpace: 'nowrap',
  },
  lastName: {
    position: 'absolute',
    insetBlockStart: 0,
    insetInlineStart: 0,
  },
  // Cuts a month off on its way in or out, clear of the ring around a day in the first or last column.
  month: {
    position: 'relative',
    paddingInline: '4px',
    marginInline: '-4px',
    overflowX: 'clip',
  },
  last: {
    position: 'absolute',
    insetBlock: 0,
    insetInline: '4px',
  },
  // One size in every view, so what stands under the calendar never moves.
  table: {
    width: '224px',
    height: '216px',
    tableLayout: 'fixed',
    borderSpacing: 0,
    borderCollapse: 'separate',
    outlineWidth: 0,
    outlineStyle: 'none',
  },
  weekday: {
    height: '24px',
    padding: 0,
    fontSize: 'var(--text-eyebrow)',
    fontWeight: 400,
    color: 'var(--muted-foreground)',
    textAlign: 'center',
  },
  slot: {
    padding: 0,
  },
  slotPeriod: {
    paddingInline: '2px',
  },
  band: {
    height: '28px',
    paddingInlineStart: '2px',
    paddingInlineEnd: '2px',
    transition: {
      'default': 'background-color var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  bandIn: {
    backgroundColor: 'color-mix(in oklab, var(--primary) 18%, transparent)',
  },
  // Each end of the band is the outline of the day that stands in it.
  bandStart: {
    paddingInlineStart: 0,
    marginInlineStart: '2px',
    borderEndStartRadius: '999px',
    borderStartStartRadius: '999px',
  },
  bandEnd: {
    paddingInlineEnd: 0,
    marginInlineEnd: '2px',
    borderStartEndRadius: '999px',
    borderEndEndRadius: '999px',
  },
  cell: {
    display: 'grid',
    placeItems: 'center',
    height: '28px',
    fontSize: 'var(--text-body)',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--foreground-2)',
    cursor: 'default',
    userSelect: 'none',
    borderRadius: '999px',
    transition: {
      'default': `color var(--motion-state),
        background-color var(--motion-state),
        scale var(--motion-state)`,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    WebkitTapHighlightColor: 'transparent',
  },
  cellFree: {
    color: {
      'default': 'var(--foreground-2)',
      ':hover': 'var(--foreground)',
    },
    cursor: 'pointer',
    backgroundColor: {
      'default': 'transparent',
      ':hover': 'var(--accent)',
    },
    scale: {
      'default': null,
      ':active': 0.96,
    },
  },
  cellToday: {
    fontWeight: 600,
    color: 'var(--primary-text)',
  },
  cellBarred: {
    color: 'var(--faint)',
  },
  cellUnavailable: {
    textDecorationLine: 'line-through',
  },
  cellSelected: {
    color: 'var(--primary-foreground)',
    backgroundColor: 'var(--primary)',
  },
});
