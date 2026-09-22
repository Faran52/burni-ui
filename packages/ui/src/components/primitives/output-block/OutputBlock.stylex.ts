import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // The block scrolls, never the page: output is read where it is, and a tall payload that pushed
  // everything below it off screen would be read nowhere.
  body: {
    marginTop: '6px',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
  },
  bound: (maxHeight: string) => ({ maxHeight }),
});
