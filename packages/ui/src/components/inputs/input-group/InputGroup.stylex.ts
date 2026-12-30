import * as stylex from '@stylexjs/stylex';

// A grid, because track sizes live on the parent: no descendant selector is needed to size a child.
export const styles = stylex.create({
  root: {
    display: 'grid',
    columnGap: '8px',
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
  // Gives back the gap that the notes take from the field they are drawn for.
  notes: {
    gridColumnStart: '1',
    paddingBlockStart: {
      'default': '5px',
      ':empty': 0,
    },
  },
  notesSecond: {
    gridColumnStart: '2',
  },
});
