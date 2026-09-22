import {
  cx,
  dialogStyles as styles,
  part,
  passthrough,
  reset,
  surface,
} from '@linteljs/ui';
import * as dialog from '@zag-js/dialog';
import { normalizeProps, useMachine } from '@zag-js/react';
import { useId } from 'react';

import { portal } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';

import { useMaterialTier } from '@primitives/material/Material.tsx';

import type { PassthroughProps } from '@linteljs/ui';
import type { FC, ReactNode } from 'react';

export type DialogVariant = 'dialog' | 'sheet';

export type DialogSize = 'sm' | 'md' | 'lg';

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
  className,
  ...rest
}) => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';
  const sheet = variant === 'sheet';

  const service = useMachine(dialog.machine, {
    id,
    open,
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
  /*
   * The scrim does not fade in, and that is deliberate.
   *
   * The panel filters through it, so a scrim animating from clear to a quarter black is a scrim
   * animating the panel: the glass samples the undimmed page on the first frame and reads light,
   * then darkens as the veil arrives under it. The veil is context and the panel is the subject,
   * so the veil is simply there and the panel is what moves. Leaving it still fades, because by
   * then the panel is going too and the two read as one thing.
   */
  // The thickest glass in the kit, and a filtered ancestor it must not be trapped inside.
  return portal(
    <div
      {...api.getBackdropProps()}
      ref={setNode}
      hidden={!mounted}
      {...part(
        'lnt-dialog__scrim',
        styles.scrim,
        mounted && styles.scrimOpen,
        exiting && surface.fadeGone,
        exiting && styles.leaving,
      )}
    >
      <div {...api.getPositionerProps()}>
        <div
          {...passthrough(rest)}
          {...api.getContentProps()}
          hidden={!mounted}
          data-variant={variant}
          {...part(
            cx('lnt-dialog', className),
            surface.glass,
            flat && surface.flat,
            exiting ? surface.slabGone : surface.slab,
            exiting ? styles.leaving : styles.arriving,
            exiting && surface.leaving,
            styles.root,
            WIDTH[size],
            sheet && styles.sheet,
          )}
        >
          <div {...part('lnt-dialog__head', styles.head, sheet && styles.headSheet)}>
            <h2 {...api.getTitleProps()} {...part('lnt-dialog__title', styles.title, hideTitle && reset.srOnly)}>
              {title}
            </h2>
          </div>
          {note !== undefined && (
            <p {...api.getDescriptionProps()} {...part('lnt-dialog__note', styles.note)}>
              {note}
            </p>
          )}
          <div {...part('lnt-dialog__body', sheet && styles.bodySheet)}>{children}</div>
          {footer !== undefined && (
            <div {...part('lnt-dialog__foot', styles.foot, sheet && styles.footSheet)}>{footer}</div>
          )}
        </div>
      </div>
    </div>,
  );
};
