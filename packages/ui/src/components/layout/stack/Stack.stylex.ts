import * as stylex from '@stylexjs/stylex';

/* The one place spacing between siblings lives. No component ships a margin of its own: a margin
 * adds to whatever gap its container already has, so the two cannot both be right. */
export const styles = stylex.create({
  root: {
    display: 'flex',
    // Or one wide child drags the whole stack past its container.
    minWidth: 0,
    flexDirection: 'column',
  },
  row: {
    flexDirection: 'row',
  },
  wrap: {
    flexWrap: 'wrap',
  },
  xs: {
    gap: '4px',
  },
  sm: {
    gap: '8px',
  },
  md: {
    gap: '14px',
  },
  lg: {
    gap: '22px',
  },
  start: {
    alignItems: 'flex-start',
  },
  center: {
    alignItems: 'center',
  },
  end: {
    alignItems: 'flex-end',
  },
  stretch: {
    alignItems: 'stretch',
  },
});
