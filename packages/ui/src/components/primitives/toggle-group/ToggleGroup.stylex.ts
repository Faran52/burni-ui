import * as stylex from '@stylexjs/stylex';

// The track itself is internal/track, which SegmentedControl and Tabs already draw.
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
