/**
 * The package entry. One compiled stylesheet ships beside it at `@linteljs/ui/styles.css`, and
 * there are no component stylesheets to import: every rule the kit draws is a StyleX style object
 * on the element that renders it.
 */
export * from './components/index.ts';

export {
  type Align,
  type Axis,
  type PassthroughProps,
  type StyleProp,
  type Tone,
} from './types/index.ts';
