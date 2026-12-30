// The framework-free half of the kit: every style object, the tokens they read, the helpers that
// touch the DOM but not a component tree, and the types both halves share.

export * from './styles.ts';

export {
  iconRegistry,
  type IconEntry,
  type IconName,
  type IconShape,
} from '@internal/icons/iconRegistry.ts';

export {
  prefersReducedMotion,
  travel,
  type Travel,
} from '@utils/motionUtils.ts';

export {
  ariaAttr,
  cx,
  dataAttr,
  part,
  passthrough,
  type PartProps,
} from '@utils/propsUtils.ts';

export {
  codeLines,
  type CodeLineMark,
  type CodeToken,
  type CodeTokenKind,
  type LineMarks,
  type TokenLine,
} from '@utils/codeUtils.ts';

export {
  diffFiles,
  type DiffFile,
  type DiffHunk,
  type DiffMark,
  type DiffRow,
  type DiffSection,
} from '@utils/diffUtils.ts';

export {
  fieldProps,
  type ControlProps,
  type DescribedProps,
  type DescriptionProps,
  type ErrorProps,
  type FieldParts,
  type FieldState,
  type LabelProps,
  type ShellProps,
} from '@utils/fieldUtils.ts';

export {
  groupBoundaries,
  groupRuns,
  type Groupable,
  type Grouped,
  type GroupRun,
} from '@utils/listUtils.ts';

export {
  dismissToast,
  pushToast,
  toastPlacement,
  toastShelf,
  toastTone,
  toastType,
  type ToastRequest,
  type ToastShelf,
  type ToastPlacement,
  type ToastPosition,
  type ToastTone,
} from '@utils/toastUtils.ts';

export {
  flattenRows,
  type FlatRow,
} from '@utils/treeUtils.ts';

export {
  type Align,
  type Axis,
  type Intent,
  type StyleArg,
  type PassthroughKey,
  type PassthroughProps,
  type PassthroughValue,
  type StyleProp,
  type Tone,
} from './types/index.ts';

export {
  bendGlass,
} from '@utils/glassUtils.ts';

export {
  lensMap,
  lensPill,
  type LensSize,
} from '@utils/lensUtils.ts';
