/**
 * Custom properties do not cross to native, which is why this emits the vocabulary twice.
 * `emit.ts` is absent on purpose: it reaches for `node:fs`, and one re-export broke every
 * browser consumer of `@burni-ui/design`.
 */
export type { ColourToken } from './colour.ts';
export {
  accents,
  colour,
  lines,
  status,
  surfaces,
  syntax,
  text,
  wells,
} from './colour.ts';
export type {
  Eased,
  MotionSpec,
  Spring,
  SpringName,
  Tween,
} from './motion.ts';
export {
  collapse,
  dismiss,
  fill,
  grab,
  leave,
  motionCss,
  popover,
  release,
  reorder,
  rise,
  springs,
  stagger,
  state,
  toggle,
} from './motion.ts';
export type { ScaleToken } from './scale.ts';
export {
  elevation,
  fonts,
  material,
  radius,
  scale,
} from './scale.ts';
