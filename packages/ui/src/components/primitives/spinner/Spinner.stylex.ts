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
    'width': 'var(--ljd-spinner-size, 16px)',
    'height': 'var(--ljd-spinner-size, 16px)',
    'color': 'currentColor',
    // Named so the gradient and the mask below fit on one line each, which is what the lint rule
    // asking for literals is really asking for.
    '--ljd-arc': 'color-mix(in oklab, currentColor 85%, transparent)',
    '--ljd-ring-edge': 'calc(100% - var(--ljd-spinner-stroke, 2px))',
    // The track. Without it the arc has nothing to measure against.
    '::before': {
      borderColor: 'color-mix(in oklab, currentColor 16%, transparent)',
      borderRadius: '50%',
      borderStyle: 'solid',
      borderWidth: 'var(--ljd-spinner-stroke, 2px)',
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
      backgroundImage: 'conic-gradient(from 0deg, transparent 0deg, var(--ljd-arc) 90deg, transparent 150deg)',
      borderRadius: '50%',
      content: '""',
      inset: 0,
      mask: 'radial-gradient(farthest-side, #0000 var(--ljd-ring-edge), #000 var(--ljd-ring-edge))',
      position: 'absolute',
    },
  },
  // The ring is a frame as well as a mark: Loader puts a glyph in the middle of it, and one
  // centred child is cheaper than a second positioned element over the top.
  sm: {
    '--ljd-spinner-size': '13px',
    '--ljd-spinner-stroke': '1.5px',
  },
  md: {
    '--ljd-spinner-size': '16px',
    '--ljd-spinner-stroke': '2px',
  },
  lg: {
    '--ljd-spinner-size': '26px',
    '--ljd-spinner-stroke': '2.5px',
  },
  xl: {
    '--ljd-spinner-size': '64px',
    '--ljd-spinner-stroke': '2px',
  },
  hosting: {
    display: 'grid',
    placeItems: 'center',
  },
});
