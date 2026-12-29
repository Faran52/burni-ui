import * as stylex from '@stylexjs/stylex';

// The mark of a current item, under every label it passes: the row has to be a stacking context.
// `useTravel` carries it there from the last one.
export const markTravel = stylex.create({
  item: {
    position: 'relative',
  },
  mark: {
    position: 'absolute',
    inset: 0,
    zIndex: -1,
    pointerEvents: 'none',
    backgroundColor: 'var(--accent)',
    borderRadius: 'var(--radius-md)',
    boxShadow: 'inset 0 1px 0 rgb(var(--veil) / .1), inset 0 0 0 1px rgb(var(--veil) / .07)',
    transformOrigin: '0 0',
    transitionTimingFunction: 'var(--motion-pop-ease)',
    transitionDuration: 'var(--motion-toggle)',
    transitionProperty: {
      'default': 'translate, scale',
      '@media (prefers-reduced-motion: reduce)': 'none',
    },
  },
});
