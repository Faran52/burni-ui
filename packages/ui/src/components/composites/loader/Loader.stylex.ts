import * as stylex from '@stylexjs/stylex';

const breathe = stylex.keyframes({
  '0%': { opacity: 0.55 },
  '50%': { opacity: 1 },
  '100%': { opacity: 0.55 },
});

export const styles = stylex.create({
  root: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  mark: {
    marginBlockEnd: '14px',
    color: 'var(--primary)',
  },
  // The glyph breathes inside the ring rather than turning with it: two things turning at two
  // rates read as a mechanism, not as waiting.
  glyph: {
    display: 'grid',
    placeItems: 'center',
    color: 'var(--primary)',
    opacity: {
      'default': null,
      '@media (prefers-reduced-motion: reduce)': 1,
    },
    animationName: {
      'default': breathe,
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
    animationDuration: '2.4s',
    animationTimingFunction: 'ease-in-out',
    animationIterationCount: 'infinite',
  },
  stage: {
    margin: 0,
    fontSize: 'var(--text-body)',
    color: 'var(--foreground-2)',
  },
});
