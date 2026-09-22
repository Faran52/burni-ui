import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  // The tier root generates no box of its own: it is here to be an ancestor, not a layout step.
  root: {
    display: 'contents',
  },
});
