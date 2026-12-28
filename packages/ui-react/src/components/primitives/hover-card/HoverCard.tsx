import {
  arrowedSurface,
  cx,
  hoverCardStyles as styles,
  passthrough,
} from '@linteljs/design';
import * as hoverCard from '@zag-js/hover-card';
import { normalizeProps } from '@zag-js/react';
import { useId } from 'react';

import { portal } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';
import { machinePart } from '@utils/propsUtils.ts';

import { useMachine } from '@hooks/useMachine.ts';
import { useReposition } from '@hooks/useReposition.ts';
import { useMaterialTier } from '@primitives/material/Material.tsx';

import { PopupArrow } from '@internal';

import type { PassthroughProps } from '@linteljs/design';
import type { Placement, Props as MachineProps } from '@zag-js/hover-card';
import type { FC, ReactNode } from 'react';

type Reshaped
  = | 'id'
    | 'positioning'
    | 'onOpenChange'
    | 'triggerValue'
    | 'defaultTriggerValue'
    | 'onTriggerValueChange';

export interface HoverCardProps extends PassthroughProps, Omit<MachineProps, Reshaped> {
  readonly children: ReactNode;
  // What the card hangs on. Pass something focusable, or the card is pointer-only.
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
  const [machineProps, elementProps] = hoverCard.splitProps(rest);

  const service = useMachine(hoverCard.machine, {
    ...machineProps,
    id,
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

  return (
    <>
      <span
        {...passthrough({
          ...elementProps,
          id: elementId,
        })}
        {...machinePart(api.getTriggerProps(), 'ljd-hover-card__trigger', styles.trigger)}
      >
        {trigger}
      </span>

      {/* A Card sets backdrop-filter, and only leaving that subtree escapes the stacking context. */}
      {portal(
        <div {...api.getPositionerProps()}>
          <div
            ref={setNode}
            {...machinePart(
              api.getContentProps(),
              cx('ljd-hover-card', className),
              ...arrowedSurface(flat, exiting),
              styles.card,
            )}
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
