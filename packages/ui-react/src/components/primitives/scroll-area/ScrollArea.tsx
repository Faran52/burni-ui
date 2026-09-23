import {
  cx,
  passthrough,
  reset,
  scrollAreaStyles as styles,
} from '@linteljs/ui';
import { mergeProps, normalizeProps } from '@zag-js/react';
import * as scrollArea from '@zag-js/scroll-area';
import { useId } from 'react';

import { machinePart } from '@utils/propsUtils.ts';

import { useMachine } from '@hooks/useMachine.ts';

import type { PassthroughProps } from '@linteljs/ui';
import type { PropTypes } from '@zag-js/react';
import type {
  FC,
  ReactNode,
  Ref,
} from 'react';

export interface ScrollAreaProps extends PassthroughProps {
  readonly children: ReactNode;
  // Where it starts scrolling rather than growing. Without one it fills whatever holds it.
  readonly maxHeight?: string | undefined;
  // A listbox's or menu's own element, so it is the viewport and keeps its machine's scrolling.
  readonly viewportProps?: PropTypes['element'] | undefined;
  readonly viewportRef?: Ref<HTMLDivElement> | undefined;
  readonly className?: string | undefined;
}

export const ScrollArea: FC<ScrollAreaProps> = ({
  children,
  maxHeight = '100%',
  viewportProps,
  viewportRef,
  className,
  ...rest
}) => {
  const id = useId();
  const service = useMachine(scrollArea.machine, {
    id,
    ids: { viewport: viewportProps?.id },
  });
  const api = scrollArea.connect(service, normalizeProps);

  return (
    <div
      {...passthrough(rest)}
      {...machinePart(api.getRootProps(), cx('lnt-scroll-area', className), styles.root)}
    >
      <div
        ref={viewportRef}
        {...machinePart(
          // Zag 1.44 gives the viewport a tab stop only when both axes overflow.
          mergeProps(
            api.getViewportProps(),
            { tabIndex: api.hasOverflowX || api.hasOverflowY ? 0 : undefined },
            viewportProps,
          ),
          'lnt-scroll-area__viewport',
          // Another machine's element owns its own focus, and its highlighted row is the mark.
          viewportProps === undefined && reset.focusRing,
          styles.viewport,
          styles.bound(maxHeight),
        )}
      >
        <div {...machinePart(api.getContentProps(), 'lnt-scroll-area__content')}>
          {children}
        </div>
      </div>

      <div
        {...machinePart(
          api.getScrollbarProps(),
          'lnt-scroll-area__bar',
          styles.bar,
          styles.barVertical,
        )}
      >
        <div {...machinePart(api.getThumbProps(), 'lnt-scroll-area__thumb', styles.thumb)} />
      </div>

      <div
        {...machinePart(
          api.getScrollbarProps({ orientation: 'horizontal' }),
          'lnt-scroll-area__bar',
          styles.bar,
          styles.barHorizontal,
        )}
      >
        <div
          {...machinePart(
            api.getThumbProps({ orientation: 'horizontal' }),
            'lnt-scroll-area__thumb',
            styles.thumb,
          )}
        />
      </div>

      <div {...machinePart(api.getCornerProps(), 'lnt-scroll-area__corner', styles.corner)} />
    </div>
  );
};
