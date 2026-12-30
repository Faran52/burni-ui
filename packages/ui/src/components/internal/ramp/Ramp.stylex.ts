import * as stylex from '@stylexjs/stylex';

// The two ends of a lit fill, the top edge and the shade under it, and the light under the pointer.
export const ramp = stylex.defineVars({
  '--burni-lit': stylex.types.color('transparent'),
  '--burni-shade': stylex.types.color('transparent'),
  '--burni-glow': stylex.types.color('transparent'),
});
