import {
  cx,
  dialogStyles as styles,
  part,
  passthrough,
  reset,
  surface,
} from '@linteljs/design';
import * as dialog from '@zag-js/dialog';
import { normalizeProps } from '@zag-js/react';
import { useId, useState } from 'react';

import { LayerContext, portalToBody } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';
import { machinePart } from '@utils/propsUtils.ts';

import { useMachine } from '@hooks/useMachine.ts';
import { IconButton } from '@primitives/icon-button/IconButton.tsx';
import { useMaterialTier } from '@primitives/material/Material.tsx';

import { Icon } from '@internal';

import type { PassthroughProps } from '@linteljs/design';
import type { FC, ReactNode } from 'react';

export type DialogVariant = 'dialog' | 'sheet';

export type DialogSize = 'sm' | 'md' | 'lg';

export type DialogRole = 'dialog' | 'alertdialog';

export interface DialogProps extends PassthroughProps {
  // Controlled. Nothing inside owns it.
  readonly open: boolean;
  readonly onClose: () => void;
  readonly children: ReactNode;
  // Required. The accessible name, rendered sr-only when the caller draws its own heading.
  readonly title: string;
  readonly hideTitle?: boolean | undefined;
  readonly note?: string | undefined;
  readonly footer?: ReactNode | undefined;
  readonly variant?: DialogVariant | undefined;
  // A width off the scale, not a class from the caller.
  readonly size?: DialogSize | undefined;
  // False for a dialog that must be answered: Escape and the scrim stop closing it.
  readonly dismissable?: boolean | undefined;
  // An alertdialog interrupts: assistive tech announces it whole rather than on arrival of focus.
  readonly role?: DialogRole | undefined;
  // A sheet's close button, drawn only when it can be dismissed.
  readonly closeLabel?: string | undefined;
  readonly className?: string | undefined;
}

const WIDTH = {
  sm: styles.sm,
  md: undefined,
  lg: styles.lg,
} as const;

export const Dialog: FC<DialogProps> = ({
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
  closeLabel = 'Close',
  className,
  ...rest
}) => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';
  const sheet = variant === 'sheet';
  const [layer, setLayer] = useState<HTMLElement | null>(null);

  const service = useMachine(dialog.machine, {
    id,
    open,
    role,
    closeOnEscape: dismissable,
    closeOnInteractOutside: dismissable,
    onOpenChange: (details) => {
      if (!details.open) {
        onClose();
      }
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
  // The scrim does not fade in, and that is deliberate.
  // The thickest glass in the kit, and a filtered ancestor it must not be trapped inside.
  return portalToBody(
    <div
      {...machinePart(
        api.getBackdropProps(),
        'ljd-dialog__scrim',
        styles.scrim,
        mounted && styles.scrimOpen,
        exiting && surface.fadeGone,
        exiting && styles.leaving,
      )}
      ref={setNode}
      hidden={!mounted}
    >
      <div {...machinePart(api.getPositionerProps(), 'ljd-dialog__positioner', styles.positioner)}>
        <div
          ref={setLayer}
          {...passthrough(rest)}
          {...machinePart(
            api.getContentProps(),
            cx('ljd-dialog', className),
            surface.glass,
            flat && surface.flat,
            exiting ? surface.slabGone : surface.slab,
            exiting ? styles.leaving : styles.arriving,
            exiting && surface.leaving,
            styles.root,
            WIDTH[size],
            sheet && styles.sheet,
          )}
          hidden={!mounted}
          data-variant={variant}
        >
          <LayerContext value={layer}>
            <div {...part('ljd-dialog__head', styles.head, sheet && styles.headSheet)}>
              <div {...part('ljd-dialog__heading', styles.heading)}>
                <h2 {...machinePart(api.getTitleProps(), 'ljd-dialog__title', styles.title, hideTitle && reset.srOnly)}>
                  {title}
                </h2>
                {note !== undefined && (
                  <p {...machinePart(api.getDescriptionProps(), 'ljd-dialog__note', styles.note)}>
                    {note}
                  </p>
                )}
              </div>
              {sheet && dismissable && (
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
            <div {...part('ljd-dialog__body', sheet && styles.bodySheet)}>{children}</div>
            {footer !== undefined && (
              <div {...part('ljd-dialog__foot', styles.foot, sheet && styles.footSheet)}>{footer}</div>
            )}
          </LayerContext>
        </div>
      </div>
    </div>,
  );
};
