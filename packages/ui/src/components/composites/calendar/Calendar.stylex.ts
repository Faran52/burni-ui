import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    display: 'grid',
    gap: '8px',
    width: 'fit-content',
    outlineWidth: 0,
    outlineStyle: 'none',
  },
  disabled: {
    pointerEvents: 'none',
    opacity: 0.5,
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
  step: {
    width: '28px',
    paddingInline: 0,
  },
  stepSpent: {
    pointerEvents: 'none',
    opacity: 0.4,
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
  band: {
    height: '28px',
  },
  bandIn: {
    backgroundColor: 'color-mix(in oklab, var(--primary) 18%, transparent)',
  },
  bandStart: {
    borderEndStartRadius: 'var(--radius-sm)',
    borderStartStartRadius: 'var(--radius-sm)',
  },
  bandEnd: {
    borderStartEndRadius: 'var(--radius-sm)',
    borderEndEndRadius: 'var(--radius-sm)',
  },
  cell: {
    display: 'grid',
    placeItems: 'center',
    height: '28px',
    marginInline: '2px',
    fontSize: 'var(--text-body)',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--foreground-2)',
    cursor: 'default',
    userSelect: 'none',
    borderRadius: 'var(--radius-sm)',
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
