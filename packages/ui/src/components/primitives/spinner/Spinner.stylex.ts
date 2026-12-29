import * as stylex from '@stylexjs/stylex';

const turn = stylex.keyframes({
  to: { rotate: '360deg' },
});

export const styles = stylex.create({
  // The size reads a variable with its own fallback, so a Spinner given no size follows whatever
  // control it is inside.
  root: {
    position: 'relative',
    display: 'inline-block',
    flex: 'none',
    width: 'var(--burni-spinner-size, 16px)',
    height: 'var(--burni-spinner-size, 16px)',
  },
  ring: {
    position: 'absolute',
    // Half the line lies outside a circle, so the box gives way by that much.
    inset: 'calc(var(--burni-spinner-stroke, 2px) / 2)',
    overflow: 'visible',
    width: 'calc(100% - var(--burni-spinner-stroke, 2px))',
    height: 'calc(100% - var(--burni-spinner-stroke, 2px))',
    fill: 'none',
    // A control with a colour of its own names the ink, or the accent would be lost on it.
    stroke: 'var(--burni-spinner-ink, var(--primary))',
    strokeWidth: 'var(--burni-spinner-stroke, 2px)',
    animationName: turn,
    animationDuration: {
      'default': '1s',
      '@media (prefers-reduced-motion: reduce)': '3s',
    },
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
  },
  // Without it the arc has nothing to measure against.
  groove: {
    strokeOpacity: 0.18,
  },
  arc: {
    strokeDasharray: '25 75',
    strokeLinecap: 'round',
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
    display: 'inline-grid',
    placeItems: 'center',
  },
});
