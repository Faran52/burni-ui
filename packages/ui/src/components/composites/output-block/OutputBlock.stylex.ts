import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // The block scrolls, never the page: a payload that pushes the rest off screen is read nowhere.
  body: {
    marginTop: '6px',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
  },
  bound: (maxHeight: string) => ({ maxHeight }),
});
