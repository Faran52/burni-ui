import {
  arrowedSurface,
  cx,
  part,
  passthrough,
  popoverStyles as styles,
  reset,
} from '@linteljs/design';
import * as popover from '@zag-js/popover';
import { normalizeProps } from '@zag-js/react';
import { useId } from 'react';

import { portal } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';
import { machinePart } from '@utils/propsUtils.ts';

import { useMachine } from '@hooks/useMachine.ts';
import { useReposition } from '@hooks/useReposition.ts';
import { Button } from '@primitives/button/Button.tsx';
import { useMaterialTier } from '@primitives/material/Material.tsx';

import { Icon, PopupArrow } from '@internal';

import type { PassthroughProps } from '@linteljs/design';
import type { ButtonSize, ButtonVariant } from '@primitives/button/Button.tsx';
import type { Placement, Props as MachineProps } from '@zag-js/popover';
import type { FC, ReactNode } from 'react';

type Reshaped
  = | 'id'
    | 'positioning'
    | 'onOpenChange'
    | 'translations'
    | 'triggerValue'
    | 'defaultTriggerValue'
    | 'onTriggerValueChange';

export interface PopoverProps extends PassthroughProps, Omit<MachineProps, Reshaped> {
  readonly children: ReactNode;
  // Content, not the button: the machine props have to land on the control.
  readonly trigger: ReactNode;
  // Required. A popover is a dialog, and a dialog is named or it is nameless to a reader.
  readonly title: string;
  readonly hideTitle?: boolean | undefined;
  readonly note?: string | undefined;
  readonly size?: ButtonSize | undefined;
  readonly variant?: ButtonVariant | undefined;
  // Required when the trigger has no text of its own.
  readonly label?: string | undefined;
  readonly placement?: Placement | undefined;
  readonly onOpenChange?: ((open: boolean) => void)
    | undefined;
  // Blocks the page behind it, traps focus, and hides everything else from a reader.
  readonly modal?: boolean | undefined;
  readonly closeLabel?: string | undefined;
  readonly className?: string | undefined;
}

export const Popover: FC<PopoverProps> = ({
  children,
  trigger,
  title,
  hideTitle = false,
  note,
  size = 'md',
  variant = 'subtle',
  label,
  placement = 'bottom',
  onOpenChange,
  modal = false,
  autoFocus = true,
  restoreFocus = true,
  closeOnInteractOutside = true,
  closeOnEscape = true,
  portalled = true,
  closeLabel = 'Close',
  className,
  // The element's id, which the machine would otherwise take for its own.
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';
  const [machineProps, elementProps] = popover.splitProps(rest);

  const service = useMachine(popover.machine, {
    ...machineProps,
    id,
    modal,
    autoFocus,
    restoreFocus,
    closeOnInteractOutside,
    closeOnEscape,
    portalled,
    translations: { closeTriggerLabel: closeLabel },
    positioning: {
      placement,
      gutter: 10,
      strategy: 'fixed',
    },
    onOpenChange: (details) => {
      onOpenChange?.(details.open);
    },
  });

  const api = popover.connect(service, normalizeProps);

  useReposition(api, placement);
  const {
    mounted,
    exiting,
    setNode,
  } = usePresence(api.open);

  return (
    <>
      <Button
        control={api.getTriggerProps()}
        size={size}
        variant={variant}
        aria-label={label}
        {...passthrough({
          ...elementProps,
          id: elementId,
        })}
      >
        {trigger}
      </Button>

      {/* A Card sets backdrop-filter, and only leaving that subtree escapes the stacking context. */}
      {portal(
        <div {...api.getPositionerProps()}>
          <div
            ref={setNode}
            {...machinePart(
              api.getContentProps(),
              cx('ljd-popover', className),
              ...arrowedSurface(flat, exiting),
              styles.panel,
              hideTitle && styles.headless,
            )}
            hidden={!mounted}
          >
            <PopupArrow
              arrow={api.getArrowProps()}
              tip={api.getArrowTipProps()}
              flat={flat}
            />
            <div {...part('ljd-popover__head', styles.head, hideTitle && styles.headHidden)}>
              <h2
                {...machinePart(
                  api.getTitleProps(),
                  'ljd-popover__title',
                  styles.title,
                  hideTitle && reset.srOnly,
                )}
              >
                {title}
              </h2>
              <button
                {...machinePart(
                  api.getCloseTriggerProps(),
                  'ljd-popover__close',
                  reset.bareButton,
                  reset.focusRing,
                  styles.close,
                )}
              >
                <Icon name="close" size={12} />
              </button>
            </div>
            {note !== undefined && (
              <p {...machinePart(api.getDescriptionProps(), 'ljd-popover__note', styles.note)}>
                {note}
              </p>
            )}
            <div {...part('ljd-popover__body', styles.body)}>{children}</div>
          </div>
        </div>,
      )}
    </>
  );
};
