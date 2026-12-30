import * as stylex from '@stylexjs/stylex';

// The track itself is internal/track, which SegmentedControl and Tabs already draw.
export const styles = stylex.create({
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    alignItems: 'flex-start',
  },
  vertical: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
});
