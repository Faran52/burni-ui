import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    isolation: 'isolate',
    display: 'inline-flex',
    alignItems: 'center',
  },
  vertical: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  none: {
    gap: 0,
  },
  xs: {
    gap: '4px',
  },
  sm: {
    gap: '8px',
  },
});
