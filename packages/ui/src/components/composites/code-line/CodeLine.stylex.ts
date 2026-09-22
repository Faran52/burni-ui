import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    display: 'flex',
    gap: '6px',
    alignItems: 'flex-start',
    paddingBlock: '4px',
    paddingInlineStart: '11px',
    paddingInlineEnd: '4px',
  },
  text: {
    flex: '1',
    minWidth: 0,
    overflowX: 'auto',
    paddingBlock: '4px',
  },
  bound: (maxHeight: string) => ({
    maxHeight,
    overflowY: 'auto',
  }),
});
