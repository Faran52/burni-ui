import * as stylex from '@stylexjs/stylex';

// The field shell draws a one-line box off the size scale. Prose needs the height back.
export const styles = stylex.create({
  shell: {
    height: 'auto',
    alignItems: 'stretch',
  },
  sm: {
    paddingBlock: '6px',
  },
  md: {
    paddingBlock: '8px',
  },
  control: {
    lineHeight: 1.55,
    resize: 'vertical',
  },
  fixed: {
    resize: 'none',
  },
});
