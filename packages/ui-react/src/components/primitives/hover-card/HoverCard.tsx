import {
  cx,
  hoverCardStyles as styles,
  passthrough,
  popSurface,
} from '@linteljs/ui';
import * as hoverCard from '@zag-js/hover-card';
import { normalizeProps, useMachine } from '@zag-js/react';
import { useId } from 'react';

import { portal } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';
import { machinePart } from '@utils/propsUtils.ts';

import { useReposition } from '@hooks/useReposition.ts';
import { useMaterialTier } from '@primitives/material/Material.tsx';

import type { PassthroughProps } from '@linteljs/ui';
import type { Placement } from '@zag-js/hover-card';
import type { FC, ReactNode } from 'react';

export interface HoverCardProps extends PassthroughProps {
  readonly children: ReactNode;
  // What the card hangs on. Pass something focusable, or the card is pointer-only.
  readonly trigger: ReactNode;
  readonly placement?: Placement | undefined;
  readonly openDelay?: number | undefined;
  readonly closeDelay?: number | undefined;
  readonly disabled?: boolean | undefined;
  readonly open?: boolean | undefined;
  readonly defaultOpen?: boolean | undefined;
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
  open,
  defaultOpen,
  onOpenChange,
  className,
  ...rest
}) => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';

  const service = useMachine(hoverCard.machine, {
    id,
    open,
    defaultOpen,
    openDelay,
    closeDelay,
    disabled,
    positioning: {
      placement,
      gutter: 8,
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
        {...passthrough(rest)}
        {...machinePart(api.getTriggerProps(), 'lnt-hover-card__trigger', styles.trigger)}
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
              cx('lnt-hover-card', className),
              ...popSurface(flat, exiting),
              styles.card,
            )}
            hidden={!mounted}
          >
            {children}
          </div>
        </div>,
      )}
    </>
  );
};
