import * as stylex from '@stylexjs/stylex';

// Grid stretches what it holds without a descendant selector, an image only when told to.
export const styles = stylex.create({
  root: {
    position: 'relative',
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    gridTemplateRows: 'minmax(0, 1fr)',
    alignItems: 'stretch',
    justifyItems: 'stretch',
    overflow: 'hidden',
  },
  ratio: (value: number) => ({
    aspectRatio: value,
  }),
});
