import * as stylex from '@stylexjs/stylex';

const fromEnd = stylex.keyframes({
  from: {
    opacity: 0,
    translate: '10px',
  },
});

const fromStart = stylex.keyframes({
  from: {
    opacity: 0,
    translate: '-10px',
  },
});

// One view taking the place of another, from the side it stands on.
export const turn = stylex.create({
  fromEnd: {
    animationName: {
      'default': fromEnd,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: 'var(--motion-toggle)',
    animationTimingFunction: 'var(--motion-pop-ease)',
  },
  fromStart: {
    animationName: {
      'default': fromStart,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: 'var(--motion-toggle)',
    animationTimingFunction: 'var(--motion-pop-ease)',
  },
});
