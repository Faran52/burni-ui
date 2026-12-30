import * as stylex from '@stylexjs/stylex';

// Across in the first part of the cycle, then a rest.
const sweep = stylex.keyframes({
  '0%': { translate: '-100% 0' },
  '60%': { translate: '100% 0' },
  '100%': { translate: '100% 0' },
});

export const styles = stylex.create({
  base: {
    'position': 'relative',
    'display': 'block',
    'overflow': 'hidden',
    'backgroundColor': 'var(--accent)',
    'borderRadius': 'var(--radius-xs)',
    '::after': {
      content: '""',
      position: 'absolute',
      inset: 0,
      backgroundImage: 'linear-gradient(90deg, transparent, rgb(var(--veil) / .04), transparent)',
      translate: '-100% 0',
      animationName: {
        'default': sweep,
        '@media (prefers-reduced-motion: reduce)': 'none',
      },
      animationDuration: '3s',
      animationTimingFunction: 'ease-in-out',
      animationIterationCount: 'infinite',
    },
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
