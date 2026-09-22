import * as stylex from '@stylexjs/stylex';

// A grid, because track sizes live on the parent: no descendant selector is needed to size a child.
export const styles = stylex.create({
  root: {
    display: 'grid',
    gap: '8px',
    alignItems: 'end',
  },
  columns: (value: string) => ({
    gridTemplateColumns: value,
  }),
  addon: {
    display: 'flex',
    alignItems: 'center',
    minWidth: 0,
    fontSize: 'var(--text-body)',
    color: 'var(--muted-foreground)',
    whiteSpace: 'nowrap',
  },
  // Lines an addon up with the control rather than the label above it.
  addonSm: {
    height: '28px',
  },
  addonMd: {
    height: '36px',
  },
});
