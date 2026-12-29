import * as stylex from '@stylexjs/stylex';

const turn = stylex.keyframes({
  to: { rotate: '360deg' },
});

export const styles = stylex.create({
  // The size reads a variable with its own fallback, so a Spinner given no size follows whatever
  // control it is inside.
  root: {
    'position': 'relative',
    'display': 'inline-block',
    'flex': 'none',
    'width': 'var(--burni-spinner-size, 16px)',
    'height': 'var(--burni-spinner-size, 16px)',
    'color': 'currentColor',
    // Named so the gradient and the mask below fit on one line each, which is what the lint rule
    // asking for literals is really asking for.
    '--burni-arc': 'color-mix(in oklab, currentColor 85%, transparent)',
    '--burni-ring-edge': 'calc(100% - var(--burni-spinner-stroke, 2px))',
    // The track. Without it the arc has nothing to measure against.
    '::before': {
      borderColor: 'color-mix(in oklab, currentColor 16%, transparent)',
      borderRadius: '50%',
      borderStyle: 'solid',
      borderWidth: 'var(--burni-spinner-stroke, 2px)',
      content: '""',
      inset: 0,
      position: 'absolute',
    },
    '::after': {
      animationDuration: {
        'default': '1.1s',
        '@media (prefers-reduced-motion: reduce)': '3s',
      },
      animationIterationCount: 'infinite',
      animationName: turn,
      animationTimingFunction: 'linear',
      backgroundImage: 'conic-gradient(from 0deg, transparent 0deg, var(--burni-arc) 90deg, transparent 150deg)',
      borderRadius: '50%',
      content: '""',
      inset: 0,
      mask: 'radial-gradient(farthest-side, #0000 var(--burni-ring-edge), #000 var(--burni-ring-edge))',
      position: 'absolute',
    },
  },
  // The ring is a frame as well as a mark: Loader puts a glyph in the middle of it, and one
  // centred child is cheaper than a second positioned element over the top.
  sm: {
    '--burni-spinner-size': '13px',
    '--burni-spinner-stroke': '1.5px',
  },
  md: {
    '--burni-spinner-size': '16px',
    '--burni-spinner-stroke': '2px',
  },
  lg: {
    '--burni-spinner-size': '26px',
    '--burni-spinner-stroke': '2.5px',
  },
  xl: {
    '--burni-spinner-size': '64px',
    '--burni-spinner-stroke': '2px',
  },
  hosting: {
    display: 'grid',
    placeItems: 'center',
  },
});
