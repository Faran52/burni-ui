import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  indicator: {
    display: {
      'default': 'flex',
      ':is([hidden])': 'none',
    },
  },
});
