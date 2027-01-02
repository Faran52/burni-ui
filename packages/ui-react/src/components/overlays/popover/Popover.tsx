import {
  arrowedSurface,
  cx,
  part,
  passthrough,
  type PassthroughProps,
  popoverStyles as styles,
  reset,
} from '@burni-ui/design';
import { useBend } from '@hooks/useBend.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { useReposition } from '@hooks/useReposition.ts';
import { Icon, PopupArrow } from '@internal';
import { portal } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';
import { machinePart } from '@utils/propsUtils.ts';
import * as popover from '@zag-js/popover';
import { normalizeProps } from '@zag-js/react';
import {
  type FC,
  type ReactNode,
  useId,
} from 'react';

import {
  Button,
  type ButtonSize,
  type ButtonVariant,
} from '../../general/button/Button.tsx';
import { useMaterialTier } from '../../layout/material/Material.tsx';

import type { Placement, Props as MachineProps } from '@zag-js/popover';

type Reshaped =
  | 'id'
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
    ids: {
      trigger: elementId,
      ...machineProps.ids,
    },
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
  const bend = useBend(setNode);

  const contentProps = machinePart(
    api.getContentProps(),
    cx('burni-popover', className),
    ...arrowedSurface(flat, exiting),
    styles.panel,
    hideTitle && styles.headless,
  );
  const titleProps = machinePart(
    api.getTitleProps(),
    'burni-popover__title',
    styles.title,
    hideTitle && reset.srOnly,
  );
  const closeTriggerProps = machinePart(
    api.getCloseTriggerProps(),
    'burni-popover__close',
    reset.bareButton,
    reset.focusRing,
    styles.close,
  );
  const descriptionProps = machinePart(api.getDescriptionProps(), 'burni-popover__note', styles.note);

  return (
    <>
      <Button
        control={api.getTriggerProps()}
        size={size}
        variant={variant}
        aria-label={label}
        {...passthrough(elementProps)}
      >
        {trigger}
      </Button>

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
            <div {...part('burni-popover__head', styles.head, hideTitle && styles.headHidden)}>
              <h2
                {...titleProps}
              >
                {title}
              </h2>
              <button
                type="button"
                {...closeTriggerProps}
              >
                <Icon name="close" size={12} />
              </button>
            </div>
            {note !== undefined && (
              <p {...descriptionProps}>
                {note}
              </p>
            )}
            <div {...part('burni-popover__body', styles.body)}>{children}</div>
          </div>
        </div>,
      )}
    </>
  );
};
