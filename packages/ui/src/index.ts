/**
 * The framework-free half of the kit: every style object, the tokens they read, the helpers that
 * touch the DOM but not a component tree, and the types both halves share.
 *
 * Nothing here imports React, or any other framework, and nothing here should. A binding package
 * like `@linteljs/ui-react` adds markup and a machine adapter on top, and the styles are compiled
 * here once, so no binding needs the StyleX plugin in its own build.
 */

export {
  openMarker as autocompleteOpenMarker,
  styles as autocompleteStyles,
} from './components/composites/autocomplete/Autocomplete.stylex.ts';

export {
  styles as loaderStyles,
} from './components/composites/loader/Loader.stylex.ts';

export {
  panelPad as menuPanelPad,
  styles as menuStyles,
} from './components/composites/menu/Menu.stylex.ts';

export {
  styles as paginationStyles,
} from './components/composites/pagination/Pagination.stylex.ts';

export {
  styles as selectStyles,
} from './components/composites/select/Select.stylex.ts';

export {
  field,
} from './components/internal/field/Field.stylex.ts';

export {
  styles as iconStyles,
} from './components/internal/icons/Icon.stylex.ts';

export {
  rowMarker as optionRowMarker,
  styles as optionStyles,
} from './components/internal/option/Option.stylex.ts';

export {
  ramp,
} from './components/internal/ramp/Ramp.stylex.ts';

export {
  reset,
} from './components/internal/reset/Reset.stylex.ts';

export {
  popSurface,
  surface,
} from './components/internal/surface/Surface.stylex.ts';

export {
  styles as barRowStyles,
} from './components/primitives/bar-row/BarRow.stylex.ts';

export {
  styles as buttonStyles,
} from './components/primitives/button/Button.stylex.ts';

export {
  styles as cardStyles,
} from './components/primitives/card/Card.stylex.ts';

export {
  inputMarker as checkboxInputMarker,
  styles as checkboxStyles,
} from './components/primitives/checkbox/Checkbox.stylex.ts';

export {
  styles as dialogStyles,
} from './components/primitives/dialog/Dialog.stylex.ts';

export {
  rootMarker as disclosureRootMarker,
  styles as disclosureStyles,
} from './components/primitives/disclosure/Disclosure.stylex.ts';

export {
  styles as disclosureCardStyles,
} from './components/primitives/disclosure-card/DisclosureCard.stylex.ts';

export {
  styles as inputStyles,
} from './components/primitives/input/Input.stylex.ts';

export {
  styles as materialStyles,
} from './components/primitives/material/Material.stylex.ts';

export {
  styles as segmentedControlStyles,
} from './components/primitives/segmented-control/SegmentedControl.stylex.ts';

export {
  draggingMarker as sliderDraggingMarker,
  vars as sliderVars,
  styles as sliderStyles,
} from './components/primitives/slider/Slider.stylex.ts';

export {
  styles as spinnerStyles,
} from './components/primitives/spinner/Spinner.stylex.ts';

export {
  styles as statusStyles,
} from './components/primitives/status/Status.stylex.ts';

export {
  vars as switchVars,
  styles as switchStyles,
} from './components/primitives/switch/Switch.stylex.ts';

export {
  rowMarker as tableRowMarker,
  scrollMarker as tableScrollMarker,
  vars as tableVars,
  styles as tableStyles,
} from './components/primitives/table/Table.stylex.ts';

export {
  styles as toastStyles,
} from './components/primitives/toast/Toast.stylex.ts';

export {
  iconRegistry,
  type IconEntry,
  type IconName,
  type IconShape,
} from './components/internal/icons/iconRegistry.ts';

export {
  collapse,
  fillBars,
  flipRows,
  morphThumb,
  prefersReducedMotion,
  slideThumb,
  toastIn,
  toastOut,
  travel,
  type Travel,
} from './utils/motionUtils.ts';

export {
  GAP,
  pageWindow,
  type PageSlot,
} from './utils/paginationUtils.ts';

export {
  ariaAttr,
  cx,
  dataAttr,
  part,
  passthrough,
  type PartProps,
} from './utils/propsUtils.ts';

export {
  flattenRows,
  type FlatRow,
} from './utils/treeUtils.ts';

export {
  type Align,
  type Axis,
  type StyleArg,
  type PassthroughKey,
  type PassthroughProps,
  type PassthroughValue,
  type StyleProp,
  type Tone,
} from './types/index.ts';
