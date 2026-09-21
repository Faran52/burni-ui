/* The same vocabulary twice: as CSS custom properties for the web, and as a plain object for
   React Native and for JS-driven motion. Custom properties do not cross to native, which is the
   whole reason this package emits both. */
export type { ColourToken } from './colour.ts';
export {
  accents,
  colour,
  lines,
  status,
  surfaces,
  text,
  wells,
} from './colour.ts';
export { emitCss } from './emit.ts';
export type { Spring,
  SpringName,
  Tween } from './motion.ts';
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
} from './motion.ts';
export type { ScaleToken } from './scale.ts';
export {
  elevation,
  fonts,
  material,
  radius,
  scale,
} from './scale.ts';
