/**
 * The React binding for LintelJS UI.
 *
 * Markup and Zag machines, over the styles in `@linteljs/ui`. Import the stylesheet from there:
 * `@linteljs/ui/styles.css`. Nothing in this package compiles a style, which is what makes a
 * binding for another framework the same size as this one.
 */
export * from './components/index.ts';

export {
  type Align,
  type Axis,
  type PassthroughProps,
  type StyleProp,
  type Tone,
} from '@linteljs/ui';
