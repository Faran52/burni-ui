import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    display: 'grid',
    gap: '10px',
    minWidth: 0,
    padding: 0,
    margin: 0,
    borderWidth: 0,
    borderStyle: 'none',
  },
  // The browser takes a legend out of the grid, so the gap below it is its own.
  legend: {
    padding: 0,
    paddingBlockEnd: '12px',
    fontSize: 'var(--text-body)',
    fontWeight: 600,
    color: 'var(--foreground)',
  },
  body: {
    display: 'grid',
    gap: '14px',
    minWidth: 0,
  },
  // Once for the set, since a field inside does not know that it is disabled.
  disabled: {
    pointerEvents: 'none',
    opacity: 0.5,
  },
});
