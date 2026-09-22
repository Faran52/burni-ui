import * as stylex from '@stylexjs/stylex';

/**
 * Size is a prop rather than a rule a host writes about its children.
 *
 * Every `<host> svg { width }` rule the kit used to carry was reaching into markup the host did
 * not render, which is the one thing StyleX cannot express and the one thing a published kit
 * should not be doing anyway. An icon it renders takes a size; a node a consumer passes in sizes
 * itself, the same as any other slot.
 */
export const styles = stylex.create({
  base: {
    flex: 'none',
  },
  // A concise body, because the compiler evaluates the returned object literal and cannot follow
  // a block with a return statement in it. StyleX gives a bare number on a length its px.
  size: (px: number) => ({
    width: px,
    height: px,
  }),
});
