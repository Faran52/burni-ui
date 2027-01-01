import {
  cx,
  dialogStyles as styles,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  type StyleArg,
  surface,
} from '@burni-ui/design';
import { useBend } from '@hooks/useBend.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { useMounted } from '@hooks/useMounted.ts';
import { useOpener } from '@hooks/useOpener.ts';
import { Icon } from '@internal';
import { LayerContext, portalToBody } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';
import { machinePart } from '@utils/propsUtils.ts';
import * as dialog from '@zag-js/dialog';
import { normalizeProps } from '@zag-js/react';
import { omit } from 'es-toolkit';
import {
  type FC,
  type ReactNode,
  useId,
  useState,
} from 'react';

import { IconButton } from '../../general/icon-button/IconButton.tsx';
import { useMaterialTier } from '../../layout/material/Material.tsx';

import type { Props as MachineProps } from '@zag-js/dialog';

export type DialogVariant = 'dialog' | 'tall';

export type DialogSize = 'sm' | 'md' | 'lg';

export type DialogRole = 'dialog' | 'alertdialog';

type Reshaped =
  | 'id'
  | 'dir'
  | 'ids'
  | 'open'
  | 'defaultOpen'
  | 'onOpenChange'
  | 'modal'
  | 'closeOnEscape'
  | 'closeOnInteractOutside'
  | 'triggerValue'
  | 'defaultTriggerValue'
  | 'onTriggerValueChange';

export interface DialogProps extends PassthroughProps, Omit<MachineProps, Reshaped> {
  // Controlled. Nothing inside owns it.
  readonly open: boolean;
  readonly onClose: () => void;
  readonly children: ReactNode;
  // Required. The accessible name, rendered sr-only when the caller draws its own heading.
  readonly title: string;
  readonly hideTitle?: boolean | undefined;
  readonly note?: string | undefined;
  readonly footer?: ReactNode;
  readonly variant?: DialogVariant | undefined;
  // A width off the scale, not a class from the caller.
  readonly size?: DialogSize | undefined;
  // False for a dialog that must be answered: Escape and the scrim stop closing it.
  readonly dismissable?: boolean | undefined;
  // An alertdialog interrupts: assistive tech announces it whole rather than on arrival of focus.
  readonly role?: DialogRole | undefined;
  // A tall dialog's close button, drawn only when it can be dismissed.
  readonly closeLabel?: string | undefined;
  readonly className?: string | undefined;
}

// For the kit's own use: another component may place the dialog and size it.
export interface DialogWindowProps extends DialogProps {
  readonly scrimStyle?: StyleArg;
  readonly surfaceStyle?: StyleArg;
}

const WIDTH = {
  sm: styles.sm,
  md: undefined,
  lg: styles.lg,
} as const;

export const DialogWindow: FC<DialogWindowProps> = ({
  open,
  onClose,
  children,
  title,
  hideTitle = false,
  note,
  footer,
  variant = 'dialog',
  size = 'md',
  dismissable = true,
  role = 'dialog',
  trapFocus = true,
  preventScroll = true,
  restoreFocus = true,
  closeLabel = 'Close',
  scrimStyle,
  surfaceStyle,
  className,
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const contentId = elementId ?? `${id}content`;
  const taken = useMounted();
  const flat = useMaterialTier() === 'flat';
  const tall = variant === 'tall';
  const [layer, setLayer] = useState<HTMLElement | null>(null);

  const [machineProps, elementProps] = dialog.splitProps(rest);
  const { initialFocusEl, finalFocusEl } = machineProps;
  const findOpener = useOpener(open, contentId);

  const service = useMachine(dialog.machine, {
    ...omit(machineProps, ['initialFocusEl', 'finalFocusEl']),
    id,
    // Through the machine, so what it points at the content follows the caller's id.
    ids: { content: contentId },
    // A layer is drawn once the page is taken over, and the machine waits one frame for it.
    open: taken && open,
    role,
    modal: true,
    trapFocus,
    preventScroll,
    restoreFocus,
    // Left out when unset, or an alertdialog loses the machine's choice of its close button.
    ...(initialFocusEl !== undefined && { initialFocusEl }),
    finalFocusEl: () => {
      return finalFocusEl?.() ?? findOpener();
    },
    closeOnEscape: dismissable,
    closeOnInteractOutside: dismissable,
    // The caller opens it, so the only change the machine reports is a close.
    onOpenChange: () => {
      onClose();
    },
  });

  const api = dialog.connect(service, normalizeProps);
  // The machine writes `hidden` the instant it closes, so the exit needs something to hold
  // the surface in the DOM while it runs.
  const {
    mounted,
    exiting,
    setNode,
  } = usePresence(api.open);
  const bend = useBend(setLayer);
  // The thickest glass in the kit, and a filtered ancestor it must not be trapped inside.
  const backdropProps = machinePart(
    api.getBackdropProps(),
    'burni-dialog__scrim',
    styles.scrim,
    scrimStyle,
    mounted && styles.scrimOpen,
    exiting ? styles.clearing : styles.dimming,
    exiting ? styles.leaving : styles.arriving,
  );
  const positionerProps = machinePart(api.getPositionerProps(), 'burni-dialog__positioner', styles.positioner);
  const contentProps = machinePart(
    api.getContentProps(),
    cx('burni-dialog', className),
    surface.glass,
    flat && surface.flat,
    exiting ? surface.slabGone : surface.slab,
    exiting ? styles.leaving : styles.arriving,
    styles.root,
    WIDTH[size],
    tall && styles.tall,
    surfaceStyle,
  );
  const titleProps = machinePart(api.getTitleProps(), 'burni-dialog__title', styles.title, hideTitle && reset.srOnly);
  const descriptionProps = machinePart(api.getDescriptionProps(), 'burni-dialog__note', styles.note);

  return portalToBody(
    <div
      {...backdropProps}
      ref={setNode}
      hidden={!mounted}
    >
      <div {...positionerProps}>
        <div
          ref={bend}
          {...passthrough(elementProps)}
          {...contentProps}
          hidden={!mounted}
          data-variant={variant}
        >
          <LayerContext value={layer}>
            <div {...part('burni-dialog__head', styles.head, tall && styles.headTall)}>
              <div {...part('burni-dialog__heading', styles.heading)}>
                <h2 {...titleProps}>
                  {title}
                </h2>
                {note !== undefined && (
                  <p {...descriptionProps}>
                    {note}
                  </p>
                )}
              </div>
              {tall && dismissable && (
                <IconButton
                  label={closeLabel}
                  size="sm"
                  control={api.getCloseTriggerProps()}
                  hideTooltip
                >
                  <Icon name="close" />
                </IconButton>
              )}
            </div>
            <div {...part('burni-dialog__body', tall ? styles.bodyTall : styles.bodyPlain)}>{children}</div>
            {footer !== undefined && (
              <div {...part('burni-dialog__foot', styles.foot, tall && styles.footTall)}>{footer}</div>
            )}
          </LayerContext>
        </div>
      </div>
    </div>,
  );
};

export const Dialog: FC<DialogProps> = (props) => {
  return <DialogWindow {...props} />;
};
