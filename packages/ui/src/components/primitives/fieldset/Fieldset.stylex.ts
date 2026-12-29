import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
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
    transition: {
      'default': 'opacity var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  notes: {
    '--note-gap': '10px',
  },
  // Once for the set: a field inside reads `--field-fade`.
  disabled: {
    '--field-fade': '1',
    'pointerEvents': 'none',
    'opacity': 0.5,
  },
});
