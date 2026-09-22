import * as stylex from '@stylexjs/stylex';

/**
 * The two ends of a lit fill: the top edge and the shade under it.
 *
 * Registered as colours, and that is the whole reason this file exists. A raised control changes
 * its fill on hover by moving these two, and an unregistered custom property has no type to
 * interpolate through, so the gradient jumps instead of easing however long the transition is.
 * One `@property` pair, shared by everything that draws a ramp.
 */
export const ramp = stylex.defineVars({
  '--lnt-lit': stylex.types.color('transparent'),
  '--lnt-shade': stylex.types.color('transparent'),
});
