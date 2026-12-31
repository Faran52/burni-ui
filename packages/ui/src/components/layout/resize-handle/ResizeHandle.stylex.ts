import * as stylex from '@stylexjs/stylex';

// What Zag writes inline on a PaneDivider's handle. The look is PaneDivider's own.
export const styles = stylex.create({
  root: {
    flexGrow: '0',
    flexShrink: '0',
    flexBasis: 'auto',
    touchAction: 'none',
    userSelect: 'none',
  },
  horizontal: {
    cursor: 'col-resize',
  },
  vertical: {
    cursor: 'row-resize',
  },
  disabled: {
    cursor: null,
    pointerEvents: 'none',
  },
});
