import * as stylex from '@stylexjs/stylex';

// The two ends of a lit fill: the top edge and the shade under it.
export const ramp = stylex.defineVars({
  '--ljd-lit': stylex.types.color('transparent'),
  '--ljd-shade': stylex.types.color('transparent'),
});
