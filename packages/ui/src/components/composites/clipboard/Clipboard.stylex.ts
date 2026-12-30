import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // Both marks in one cell, so neither the button nor the eye moves while they trade.
  marks: {
    display: 'grid',
    placeItems: 'center',
  },
  indicator: {
    display: 'flex',
    gridColumnStart: '1',
    gridRowStart: '1',
    transition: {
      'default': 'opacity var(--motion-state), scale var(--motion-state), visibility var(--motion-state)',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
  away: {
    visibility: 'hidden',
    opacity: 0,
    scale: '.9',
  },
});
