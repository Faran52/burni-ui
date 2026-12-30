import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // One grid, not one per row: every bar shares a baseline only if the columns do.
  list: {
    display: 'grid',
    gridTemplateColumns: 'minmax(0, max-content) minmax(3.5rem, 1fr) max-content',
    rowGap: '9px',
    columnGap: '12px',
    alignItems: 'center',
    padding: 0,
    margin: 0,
    listStyle: 'none',
  },
  listTrailing: {
    gridTemplateColumns: 'minmax(0, max-content) minmax(3.5rem, 1fr) max-content max-content',
  },
  // The row contributes cells to the list grid rather than a box of its own.
  row: {
    display: 'contents',
  },
  labelCell: {
    display: 'flex',
    gap: '6px',
    alignItems: 'center',
    minWidth: 0,
  },
  label: {
    minWidth: 0,
    overflow: 'hidden',
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-body)',
    color: 'var(--foreground)',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  qualifier: {
    flex: 'none',
    fontFamily: 'var(--font-sans)',
    fontSize: 'var(--text-eyebrow)',
    color: 'var(--muted-foreground)',
    textTransform: 'uppercase',
    letterSpacing: '.06em',
  },
  track: {
    height: '6px',
    overflow: 'hidden',
    backgroundColor: 'var(--sink-deep)',
    borderRadius: '999px',
    boxShadow: 'var(--sink-edge)',
  },
  // Slid, not squeezed, which would flatten its round end.
  extent: (offset: number) => ({
    transform: `translateX(${String(offset)}%)`,
  }),
  fill: {
    display: 'block',
    height: '100%',
    backgroundColor: 'var(--primary)',
    borderRadius: '999px',
    transition: {
      'default': 'transform var(--motion-toggle) var(--motion-toggle-ease)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  figure: {
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-figure)',
    fontVariantNumeric: 'tabular-nums',
    color: 'var(--muted-foreground)',
    textAlign: 'end',
    whiteSpace: 'nowrap',
  },
});
