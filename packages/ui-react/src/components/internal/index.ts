/*
 * Not public. The shared pieces several components draw the same way.
 *
 * The style objects these used to carry live in `@linteljs/ui` now, so this is only the two
 * internal components: the icon and the row that Menu, Select and Autocomplete all draw.
 */

export {
  type IconProps,
  Icon,
} from './icons/Icon.tsx';

export {
  type OptionProps,
  type OptionTone,
  Option,
} from './option/Option.tsx';
