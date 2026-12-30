import {
  cx,
  paneDividerStyles as styles,
  passthrough,
  type PassthroughProps,
  reset,
} from '@burni-ui/design';
import { useMachine } from '@hooks/useMachine.ts';
import { machinePart } from '@utils/propsUtils.ts';
import { normalizeProps } from '@zag-js/react';
import * as splitter from '@zag-js/splitter';
import { omit } from 'es-toolkit';
import {
  type FC,
  type ReactNode,
  useId,
} from 'react';

import { PaneBody } from './partials/PaneBody.tsx';
import { paneMachine } from './utils/machineUtils.ts';

export interface Pane {
  readonly id: string;
  readonly content: ReactNode;
  // Percentages of the group, which is the unit the machine reports back.
  readonly minSize?: number | undefined;
  readonly maxSize?: number | undefined;
  readonly collapsible?: boolean | undefined;
  readonly collapsedSize?: number | undefined;
  // Only needed when a pane renders conditionally, so the machine can put it back in place.
  readonly order?: number | undefined;
}

export interface PaneDividerProps extends PassthroughProps {
  readonly panes: readonly Pane[];
  // Names every handle. Numbered from the start when there are more than two panes.
  readonly label: string;
  readonly orientation?: 'horizontal' | 'vertical' | undefined;
  // Controlled sizes. Leave it off and `defaultSize` starts the machine, which then owns them.
  readonly size?: readonly number[] | undefined;
  readonly defaultSize?: readonly number[] | undefined;
  readonly onResize?: ((size: readonly number[]) => void)
    | undefined;
  readonly onResizeStart?: (() => void)
    | undefined;
  readonly onResizeEnd?: ((size: readonly number[]) => void)
    | undefined;
  readonly onCollapse?: ((paneId: string) => void)
    | undefined;
  readonly onExpand?: ((paneId: string) => void)
    | undefined;
  readonly keyboardResizeBy?: number | undefined;
  readonly disabled?: boolean | undefined;
  readonly className?: string | undefined;
}

export const PaneDivider: FC<PaneDividerProps> = ({
  panes,
  label,
  orientation = 'horizontal',
  size,
  defaultSize,
  onResize,
  onResizeStart,
  onResizeEnd,
  onCollapse,
  onExpand,
  keyboardResizeBy,
  disabled = false,
  className,
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const horizontal = orientation === 'horizontal';

  const service = useMachine(paneMachine, {
    id,
    ids: { root: elementId },
    orientation,
    keyboardResizeBy,
    size: size === undefined ? undefined : [...size],
    defaultSize: defaultSize === undefined ? undefined : [...defaultSize],
    panels: panes
      .map((pane) => {
        return omit(pane, ['content']);
      }),
    onResize: (details) => {
      onResize?.(details.size);
    },
    onResizeStart,
    onResizeEnd: (details) => {
      onResizeEnd?.(details.size);
    },
    onCollapse: (details) => {
      onCollapse?.(details.panelId);
    },
    onExpand: (details) => {
      onExpand?.(details.panelId);
    },
  });

  const api = splitter.connect(service, normalizeProps);
  const sizes = api.getSizes();

  const handleLabel = (handleId: string): string => {
    const before = panes
      .findIndex((pane) => {
        return pane.id === handleId.split(':')[0];
      });

    return panes.length > 2 ? `${label} ${String(before + 1)}` : label;
  };

  const rootProps = machinePart(api.getRootProps(), cx('burni-panes', className));

  return (
    <div
      {...passthrough(rest)}
      {...rootProps}
    >
      {api
        .getItems()
        .map((item) => {
          if (item.type === 'panel') {
            const index = panes
              .findIndex((pane) => {
                return pane.id === item.id;
              });

            return (
              <PaneBody
                key={item.id}
                control={api.getPanelProps({ id: item.id })}
                shut={sizes[index] === 0}
              >
                {panes[index]?.content}
              </PaneBody>
            );
          }

          const resizeTriggerProps = machinePart(
            api.getResizeTriggerProps({
              id: item.id,
              disabled,
            }),
            'burni-panes__handle',
            reset.focusRing,
            styles.handle,
            horizontal ? styles.handleHorizontal : styles.handleVertical,
          );
          const gripProps = machinePart(
            api.getResizeTriggerIndicator({
              id: item.id,
              disabled,
            }),
            'burni-panes__grip',
            styles.grip,
            horizontal ? styles.gripHorizontal : styles.gripVertical,
          );

          return (
            <div
              key={item.id}
              {...resizeTriggerProps}
              aria-label={handleLabel(item.id)}
            >
              <span
                {...gripProps}
              />
            </div>
          );
        })}
    </div>
  );
};
