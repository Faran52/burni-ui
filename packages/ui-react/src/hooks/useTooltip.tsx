import {
  arrowedSurface,
  cx,
  passthrough,
  surface as surfaceStyles,
  tooltipStyles as styles,
} from '@linteljs/design';
import { normalizeProps } from '@zag-js/react';
import * as tooltip from '@zag-js/tooltip';
import { useId } from 'react';

import { portal } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';
import { machinePart } from '@utils/propsUtils.ts';

import { useMachine } from '@hooks/useMachine.ts';
import { useReposition } from '@hooks/useReposition.ts';
import { useMaterialTier } from '@primitives/material/Material.tsx';

import { PopupArrow } from '@internal/popup-arrow/PopupArrow.tsx';

import type { PassthroughProps } from '@linteljs/design';
import type { PropTypes } from '@zag-js/react';
import type { Placement, Props as MachineProps } from '@zag-js/tooltip';
import type { ReactNode } from 'react';

// Reshaped, not forwarded; aria-label too, because handed it Zag drops role=tooltip and the id.
type Reshaped
  = | 'id'
    | 'positioning'
    | 'onOpenChange'
    | 'triggerValue'
    | 'defaultTriggerValue'
    | 'onTriggerValueChange'
    | 'aria-label';

export interface TooltipOptions extends PassthroughProps, Omit<MachineProps, Reshaped> {
  readonly content: ReactNode;
  readonly placement?: Placement | undefined;
  // Keeps it open while the pointer is over the content, for a tooltip holding a link.
  readonly interactive?: boolean | undefined;
  readonly onOpenChange?: ((open: boolean) => void)
    | undefined;
  readonly className?: string | undefined;
}

export interface TooltipParts {
  // Goes on Button's `control`, so the description lands on the element that takes the focus.
  readonly control: PropTypes['button'];
  readonly surface: ReactNode;
}

export const useTooltip = ({
  content,
  placement = 'top',
  openDelay = 400,
  closeDelay = 150,
  interactive = false,
  disabled = false,
  onOpenChange,
  closeOnClick = true,
  closeOnEscape = true,
  closeOnPointerDown = true,
  closeOnScroll = true,
  className,
  // The element's id and label, which the machine would otherwise take for its own.
  id: elementId,
  'aria-label': elementLabel,
  ...rest
}: TooltipOptions): TooltipParts => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';
  const [machineProps, elementProps] = tooltip.splitProps(rest);

  const service = useMachine(tooltip.machine, {
    ...machineProps,
    id,
    openDelay,
    closeDelay,
    interactive,
    disabled,
    closeOnClick,
    closeOnEscape,
    closeOnPointerDown,
    closeOnScroll,
    positioning: {
      placement,
      gutter: 8,
      strategy: 'fixed',
    },
    onOpenChange: (details) => {
      onOpenChange?.(details.open);
    },
  });

  const api = tooltip.connect(service, normalizeProps);

  useReposition(api, placement);
  const {
    mounted,
    exiting,
    setNode,
  } = usePresence(api.open);

  // A Card sets backdrop-filter, and only leaving that subtree escapes the stacking context.
  const surface = portal(
    <div {...api.getPositionerProps()}>
      <div
        ref={setNode}
        {...passthrough({
          ...elementProps,
          'id': elementId,
          'aria-label': elementLabel,
        })}
        {...machinePart(
          api.getContentProps(),
          cx('ljd-tooltip', className),
          ...arrowedSurface(flat, exiting),
          surfaceStyles.arrowedSmall,
          styles.content,
        )}
        hidden={!mounted}
      >
        <PopupArrow
          arrow={api.getArrowProps()}
          tip={api.getArrowTipProps()}
          flat={flat}
        />
        {content}
      </div>
    </div>,
  );

  return {
    control: api.getTriggerProps(),
    surface,
  };
};
