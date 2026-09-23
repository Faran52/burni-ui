import * as stylex from '@stylexjs/stylex';

// Size is a prop rather than a rule a host writes about its children.
export const styles = stylex.create({
  base: {
    flex: 'none',
  },
  // A concise body, because the compiler evaluates the returned object literal and cannot follow
  // a block with a return statement in it. StyleX gives a bare number on a length its px.
  mirrored: {
    scale: '-1 1',
  },
  size: (px: number) => ({
    width: px,
    height: px,
  }),
});
