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
  },
  frame: {
    display: 'block',
    maxWidth: '100%',
    height: 'auto',
    fill: 'black',
    shapeRendering: 'crispEdges',
  },
});
