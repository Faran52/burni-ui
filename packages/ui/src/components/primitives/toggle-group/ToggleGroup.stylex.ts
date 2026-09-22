import * as stylex from '@stylexjs/stylex';

// The track itself is internal/track, which SegmentedControl and Tabs already draw. This is only
// what a group of independent toggles adds to it.
export const styles = stylex.create({
  field: {
    display: 'grid',
    gap: '5px',
    justifyItems: 'start',
  },
  vertical: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
});
