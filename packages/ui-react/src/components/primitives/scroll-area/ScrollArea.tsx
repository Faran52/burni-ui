import {
  cx,
  passthrough,
  reset,
  scrollAreaStyles as styles,
} from '@linteljs/ui';
import {
  mergeProps,
  normalizeProps,
  useMachine,
} from '@zag-js/react';
import * as scrollArea from '@zag-js/scroll-area';
import { useId } from 'react';

import { machinePart } from '@utils/propsUtils.ts';

import type { PassthroughProps } from '@linteljs/ui';
import type { FC, ReactNode } from 'react';

export interface ScrollAreaProps extends PassthroughProps {
  readonly children: ReactNode;
  // Where it starts scrolling rather than growing. Without one it fills whatever holds it.
  readonly maxHeight?: string | undefined;
  readonly className?: string | undefined;
}

export const ScrollArea: FC<ScrollAreaProps> = ({
  children,
  maxHeight = '100%',
  className,
  ...rest
}) => {
  const id = useId();
  const service = useMachine(scrollArea.machine, { id });
  const api = scrollArea.connect(service, normalizeProps);

  return (
    <div
      {...passthrough(rest)}
      {...machinePart(api.getRootProps(), cx('lnt-scroll-area', className), styles.root)}
    >
      <div
        {...machinePart(
          // Zag 1.44 gives the viewport a tab stop only when both axes overflow.
          mergeProps(api.getViewportProps(), { tabIndex: api.hasOverflowX || api.hasOverflowY ? 0 : undefined }),
          'lnt-scroll-area__viewport',
          reset.focusRing,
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
