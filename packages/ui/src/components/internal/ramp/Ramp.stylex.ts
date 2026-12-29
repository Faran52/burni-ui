import * as stylex from '@stylexjs/stylex';

// The two ends of a lit fill: the top edge and the shade under it.
export const ramp = stylex.defineVars({
  '--burni-lit': stylex.types.color('transparent'),
  '--burni-shade': stylex.types.color('transparent'),
});
