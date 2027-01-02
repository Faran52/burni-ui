import {
  arrowedSurface,
  cx,
  hoverCardStyles as styles,
  passthrough,
  type PassthroughProps,
  reset,
} from '@burni-ui/design';
import { useBend } from '@hooks/useBend.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { useReposition } from '@hooks/useReposition.ts';
import { useTabStop } from '@hooks/useTabStop.ts';
import { PopupArrow } from '@internal';
import { portal } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';
import { machinePart } from '@utils/propsUtils.ts';
import * as hoverCard from '@zag-js/hover-card';
import { normalizeProps } from '@zag-js/react';
import {
  type FC,
  type ReactNode,
  useId,
  useRef,
} from 'react';

import { useMaterialTier } from '../../layout/material/Material.tsx';

import type { Placement, Props as MachineProps } from '@zag-js/hover-card';

type Reshaped =
  | 'id'
  | 'positioning'
  | 'onOpenChange'
  | 'triggerValue'
  | 'defaultTriggerValue'
  | 'onTriggerValueChange';

export interface HoverCardProps extends PassthroughProps, Omit<MachineProps, Reshaped> {
  readonly children: ReactNode;
  // What the card hangs on. It becomes a tab stop itself when nothing in it is one.
  readonly trigger: ReactNode;
  readonly placement?: Placement | undefined;
  readonly onOpenChange?: ((open: boolean) => void)
    | undefined;
  readonly className?: string | undefined;
}

export const HoverCard: FC<HoverCardProps> = ({
  children,
  trigger,
  placement = 'bottom',
  openDelay = 600,
  closeDelay = 300,
  disabled = false,
  onOpenChange,
  className,
  // The element's id, which the machine would otherwise take for its own.
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tabStop = useTabStop(triggerRef);
  const [machineProps, elementProps] = hoverCard.splitProps(rest);

  const service = useMachine(hoverCard.machine, {
    ...machineProps,
    id,
    ids: {
      trigger: elementId,
      ...machineProps.ids,
    },
    openDelay,
    closeDelay,
    disabled,
    positioning: {
      placement,
      gutter: 10,
      strategy: 'fixed',
    },
    onOpenChange: (details) => {
      onOpenChange?.(details.open);
    },
  });

  const api = hoverCard.connect(service, normalizeProps);

  useReposition(api, placement);

  const {
    mounted,
    exiting,
    setNode,
  } = usePresence(api.open);
  const bend = useBend(setNode);

  const triggerProps = machinePart(api.getTriggerProps(), 'burni-hover-card__trigger', reset.focusRing, styles.trigger);
  const contentProps = machinePart(
    api.getContentProps(),
    cx('burni-hover-card', className),
    ...arrowedSurface(flat, exiting),
    styles.card,
  );

  return (
    <>
      <span
        {...passthrough(elementProps)}
        {...triggerProps}
        ref={triggerRef}
        tabIndex={disabled ? undefined : tabStop}
      >
        {trigger}
      </span>

      {/* A Card sets backdrop-filter, and only leaving that subtree escapes the stacking context. */}
      {portal(
        <div {...api.getPositionerProps()}>
          <div
            ref={bend}
            {...contentProps}
            hidden={!mounted}
          >
            <PopupArrow
              arrow={api.getArrowProps()}
              tip={api.getArrowTipProps()}
              flat={flat}
            />
            {children}
          </div>
        </div>,
      )}
    </>
  );
};
