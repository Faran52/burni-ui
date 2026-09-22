import {
  cx,
  passthrough,
  popSurface,
  tooltipStyles as styles,
} from '@linteljs/ui';
import { normalizeProps, useMachine } from '@zag-js/react';
import * as tooltip from '@zag-js/tooltip';
import { useId } from 'react';

import { portal } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';
import { machinePart } from '@utils/propsUtils.ts';

import { useReposition } from '@hooks/useReposition.ts';
import { useMaterialTier } from '@primitives/material/Material.tsx';

import type { PassthroughProps } from '@linteljs/ui';
import type { PropTypes } from '@zag-js/react';
import type { Placement } from '@zag-js/tooltip';
import type { ReactNode } from 'react';

export interface TooltipOptions extends PassthroughProps {
  readonly content: ReactNode;
  readonly placement?: Placement | undefined;
  readonly openDelay?: number | undefined;
  readonly closeDelay?: number | undefined;
  // Keeps it open while the pointer is over the content, for a tooltip holding a link.
  readonly interactive?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly open?: boolean | undefined;
  readonly defaultOpen?: boolean | undefined;
  readonly onOpenChange?: ((open: boolean) => void)
    | undefined;
  readonly closeOnClick?: boolean | undefined;
  readonly closeOnEscape?: boolean | undefined;
  readonly closeOnPointerDown?: boolean | undefined;
  readonly closeOnScroll?: boolean | undefined;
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
  open,
  defaultOpen,
  onOpenChange,
  closeOnClick = true,
  closeOnEscape = true,
  closeOnPointerDown = true,
  closeOnScroll = true,
  className,
  ...rest
}: TooltipOptions): TooltipParts => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';

  const service = useMachine(tooltip.machine, {
    id,
    open,
    defaultOpen,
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
      gutter: 6,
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
        {...passthrough(rest)}
        {...machinePart(
          api.getContentProps(),
          cx('lnt-tooltip', className),
          ...popSurface(flat, exiting),
          styles.content,
        )}
        hidden={!mounted}
      >
        {content}
      </div>
    </div>,
  );

  return {
    control: api.getTriggerProps(),
    surface,
  };
};
