/* The same vocabulary twice: as CSS custom properties for the web, and as a plain object for
   React Native and for JS-driven motion. Custom properties do not cross to native, which is the
   whole reason this package emits both.
 *
 * `emit.ts` is deliberately absent. It writes a file, so it reaches for `node:fs`, and anything
 * exported from here ends up in a browser bundle: one re-export was enough to break every
 * consumer of `@linteljs/ui` in a browser. It is a build script, run by `pnpm build`. */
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
