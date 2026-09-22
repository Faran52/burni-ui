import * as stylex from '@stylexjs/stylex';

const turn = stylex.keyframes({
  to: { rotate: '360deg' },
});

export const styles = stylex.create({
  /*
   * The size reads a variable with its own fallback, so a Spinner given no size follows whatever
   * control it is inside. Button sets the variable; an explicit `size` sets it here and wins,
   * which is the way round the old descendant rule had backwards.
   */
  root: {
    'position': 'relative',
    'display': 'inline-block',
    'flex': 'none',
    'width': 'var(--lnt-spinner-size, 16px)',
    'height': 'var(--lnt-spinner-size, 16px)',
    'color': 'currentColor',
    // Named so the gradient and the mask below fit on one line each, which is what the lint rule
    // asking for literals is really asking for.
    '--lnt-arc': 'color-mix(in oklab, currentColor 85%, transparent)',
    '--lnt-ring-edge': 'calc(100% - var(--lnt-spinner-stroke, 2px))',
    // The track. Without it the arc has nothing to measure against.
    '::before': {
      borderColor: 'color-mix(in oklab, currentColor 16%, transparent)',
      borderRadius: '50%',
      borderStyle: 'solid',
      borderWidth: 'var(--lnt-spinner-stroke, 2px)',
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
      backgroundImage: 'conic-gradient(from 0deg, transparent 0deg, var(--lnt-arc) 90deg, transparent 150deg)',
      borderRadius: '50%',
      content: '""',
      inset: 0,
      mask: 'radial-gradient(farthest-side, #0000 var(--lnt-ring-edge), #000 var(--lnt-ring-edge))',
      position: 'absolute',
    },
  },
  // The ring is a frame as well as a mark: Loader puts a glyph in the middle of it, and one
  // centred child is cheaper than a second positioned element over the top.
  sm: {
    '--lnt-spinner-size': '13px',
    '--lnt-spinner-stroke': '1.5px',
  },
  md: {
    '--lnt-spinner-size': '16px',
    '--lnt-spinner-stroke': '2px',
  },
  lg: {
    '--lnt-spinner-size': '26px',
    '--lnt-spinner-stroke': '2.5px',
  },
  xl: {
    '--lnt-spinner-size': '64px',
    '--lnt-spinner-stroke': '2px',
  },
  hosting: {
    display: 'grid',
    placeItems: 'center',
  },
});
