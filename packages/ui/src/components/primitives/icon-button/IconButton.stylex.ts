import * as stylex from '@stylexjs/stylex';

// Square, over the Button geometry it otherwise keeps: same heights, same ramps, no label to make
// room for.
export const styles = stylex.create({
  base: {
    flex: 'none',
    paddingInline: 0,
  },
  sm: {
    width: '28px',
  },
  md: {
    width: '36px',
  },
  // Lit rather than merely darker, because a toggle that is on has to read as on at a glance and
  // aria-pressed is not visible.
  pressed: {
    color: 'var(--foreground)',
    backgroundColor: {
      'default': 'var(--accent)',
      ':hover': 'color-mix(in oklab, var(--accent) 80%, #fff)',
    },
    backgroundImage: 'none',
    boxShadow: 'var(--shadow-pressed)',
  },
});
