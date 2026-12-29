import * as stylex from '@stylexjs/stylex';

// The same breath the Loader uses, so everything waiting in this kit waits the same way.
const breathe = stylex.keyframes({
  '0%': { opacity: 0.55 },
  '50%': { opacity: 1 },
  '100%': { opacity: 0.55 },
});

export const styles = stylex.create({
  base: {
    display: 'block',
    backgroundColor: 'var(--accent)',
    borderRadius: 'var(--radius-xs)',
    animationName: {
      'default': breathe,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: '1.4s',
    animationIterationCount: 'infinite',
  },
  round: {
    flex: 'none',
    borderRadius: '999px',
  },
  // The measure asked for, never wider than what holds it, so one bar serves an avatar and a
  // table column without the caller knowing which it is in.
  size: (width: string, height: string) => ({
    width,
    maxWidth: '100%',
    height,
    minHeight: height,
  }),
});
