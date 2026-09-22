import * as stylex from '@stylexjs/stylex';

// Grid rather than block: a grid item stretches to its track, so no descendant selector is needed.
export const styles = stylex.create({
  root: {
    position: 'relative',
    display: 'grid',
    gridTemplateColumns: '1fr',
    gridTemplateRows: '1fr',
    overflow: 'hidden',
  },
  ratio: (value: number) => ({
    aspectRatio: value,
  }),
});
