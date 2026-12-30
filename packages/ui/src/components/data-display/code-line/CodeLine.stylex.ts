import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  root: {
    display: 'flex',
    alignItems: 'flex-start',
  },
  text: {
    flex: '1',
    minWidth: 0,
    overflowX: 'auto',
    paddingInline: '12px',
    maskImage: {
      'default': `linear-gradient(to bottom, transparent, #000 9px calc(100% - 9px), transparent),
        linear-gradient(to right, transparent, #000 12px calc(100% - 12px), transparent)`,
      ':focus-visible': 'none',
    },
    maskComposite: 'intersect',
  },
  copy: {
    margin: '4px',
  },
  bound: (maxHeight: string) => ({
    maxHeight,
    overflowY: 'auto',
  }),
});
