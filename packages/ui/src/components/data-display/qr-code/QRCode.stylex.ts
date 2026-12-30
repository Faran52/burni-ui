import * as stylex from '@stylexjs/stylex';

// Black on white in either theme: many scanners cannot read a code the other way round.
export const styles = stylex.create({
  root: {
    justifySelf: 'start',
    width: 'fit-content',
    maxWidth: '100%',
    overflow: 'hidden',
    backgroundColor: 'white',
    borderRadius: 'var(--radius-md)',
    // Where the quiet zone ends on a page as white as it is.
    boxShadow: '0 0 0 1px rgb(var(--veil) / .12)',
  },
  frame: {
    display: 'block',
    maxWidth: '100%',
    height: 'auto',
    fill: 'black',
    shapeRendering: 'crispEdges',
  },
});
