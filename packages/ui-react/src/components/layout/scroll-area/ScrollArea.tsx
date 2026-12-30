import {
  cx,
  passthrough,
  type PassthroughProps,
  reset,
  scrollAreaStyles as styles,
} from '@burni-ui/design';
import { useMachine } from '@hooks/useMachine.ts';
import { machinePart } from '@utils/propsUtils.ts';
import {
  mergeProps,
  normalizeProps,
  type PropTypes,
} from '@zag-js/react';
import * as scrollArea from '@zag-js/scroll-area';
import {
  type FC,
  type ReactNode,
  type Ref,
  useId,
} from 'react';

import { useDirection } from '../material/Material.tsx';

export interface ScrollAreaBaseProps extends PassthroughProps {
  readonly children: ReactNode;
  // Where it starts scrolling rather than growing. Without one it fills whatever holds it.
  readonly maxHeight?: string | undefined;
  readonly viewportRef?: Ref<HTMLDivElement> | undefined;
  readonly className?: string | undefined;
}

export interface ScrollAreaNamedProps extends ScrollAreaBaseProps {
  // Required, since the area takes the focus to be scrolled by keys. For a screen reader alone.
  readonly label: string;
  readonly viewportProps?: undefined;
}

export interface ScrollAreaViewportProps extends ScrollAreaBaseProps {
  // A listbox's or menu's own element, named by its machine, so it is the viewport and scrolls as it says.
  readonly viewportProps: PropTypes['element'];
  readonly label?: undefined;
}

export type ScrollAreaProps = ScrollAreaNamedProps | ScrollAreaViewportProps;

export const ScrollArea: FC<ScrollAreaProps> = ({
  children,
  label,
  maxHeight = '100%',
  viewportProps,
  viewportRef,
  className,
  id: elementId,
  'aria-label': elementLabel = label,
  'aria-labelledby': elementLabelledby,
  ...rest
}) => {
  const id = useId();
  const rtl = useDirection() === 'rtl';
  const service = useMachine(scrollArea.machine, {
    id,
    ids: {
      root: elementId,
      viewport: viewportProps?.id,
    },
  });
  const api = scrollArea.connect(service, normalizeProps);

  const named = elementLabel !== undefined || elementLabelledby !== undefined;
  const rootProps = machinePart(api.getRootProps(), cx('burni-scroll-area', className), styles.root);
  // Zag 1.49 gives the viewport a tab stop only when both axes overflow.
  const viewportMergedProps = mergeProps(
    api.getViewportProps(),
    {
      tabIndex: api.hasOverflowX || api.hasOverflowY ? 0 : undefined,
      // The name goes on what takes the focus, which needs a role that can hold one.
      role: named ? 'region' : 'presentation',
    },
    viewportProps,
  );
  const contentProps = machinePart(
    api.getContentProps(),
    'burni-scroll-area__content',
    viewportProps === undefined && styles.content,
  );
  const scrollbarProps = machinePart(
    api.getScrollbarProps(),
    'burni-scroll-area__bar',
    styles.bar,
    styles.barVertical,
  );
  const thumbProps = machinePart(api.getThumbProps(), 'burni-scroll-area__thumb', styles.thumb);
  const horizontalBarProps = machinePart(
    api.getScrollbarProps({ orientation: 'horizontal' }),
    'burni-scroll-area__bar',
    styles.bar,
    styles.barHorizontal,
  );
  const horizontalThumbProps = machinePart(
    api.getThumbProps({ orientation: 'horizontal' }),
    'burni-scroll-area__thumb',
    styles.thumb,
  );
  const cornerProps = machinePart(api.getCornerProps(), 'burni-scroll-area__corner', styles.corner);
  const viewportPartProps = machinePart(
    viewportMergedProps,
    'burni-scroll-area__viewport',
    // Another machine's element owns its own focus, and its highlighted row is the mark.
    viewportProps === undefined && reset.focusRing,
    styles.viewport,
    // A popup's list brings its own.
    viewportProps === undefined && styles.edges,
    viewportProps === undefined && rtl && styles.edgesRtl,
    styles.bound(maxHeight),
  );

  return (
    <div
      {...passthrough(rest)}
      {...rootProps}
    >
      <div
        ref={viewportRef}
        {...passthrough({
          'aria-label': elementLabel,
          'aria-labelledby': elementLabelledby,
        })}
        {...viewportPartProps}
      >
        <div {...contentProps}>
          {children}
        </div>
      </div>

      <div
        {...scrollbarProps}
      >
        <div {...thumbProps} />
      </div>

      <div
        {...horizontalBarProps}
      >
        <div
          {...horizontalThumbProps}
        />
      </div>

      <div {...cornerProps} />
    </div>
  );
};
