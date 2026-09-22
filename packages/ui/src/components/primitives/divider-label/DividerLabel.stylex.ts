import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    display: 'flex',
    gap: '10px',
    alignItems: 'center',
    paddingBlock: '4px',
    userSelect: 'none',
  },
  rule: {
    flex: '1',
    height: '1px',
    backgroundColor: 'var(--hair)',
  },
  // Clamped, because a long label would squeeze both rules out and the break would stop reading
  // as a break.
  label: {
    maxWidth: '70%',
    overflow: 'hidden',
    fontSize: 'var(--text-figure)',
    letterSpacing: '.04em',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    color: 'var(--dim)',
  },
});
