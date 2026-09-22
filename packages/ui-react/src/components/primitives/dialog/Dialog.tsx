import {
  cx,
  dialogStyles as styles,
  passthrough,
  reset,
  surface,
} from '@linteljs/ui';
import * as stylex from '@stylexjs/stylex';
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
  const scrimProps = stylex.props(
    styles.scrim,
    mounted && styles.scrimOpen,
    exiting && surface.fadeGone,
    exiting && styles.leaving,
  );
  /*
   * The entrance rides the positioner, and the glass sits still inside it.
   *
   * An element that carries `backdrop-filter` has to re-snapshot what is behind it every frame
   * it moves, and the first frames of a scale land before the snapshot does: the panel showed its
   * own tint with nothing behind it, which is a dark slab, and turned into glass when the
   * animation stopped. The plan already says never to animate a backdrop filter; this is the
   * same rule one step out, that the thing carrying the material is not the thing that moves.
   */
  const positionerProps = stylex.props(
    exiting ? surface.slabGone : surface.slab,
    exiting ? styles.leaving : styles.arriving,
  );
  const rootProps = stylex.props(
    surface.glass,
    flat && surface.flat,
    exiting && surface.leaving,
    styles.root,
    WIDTH[size],
    sheet && styles.sheet,
  );
  const headProps = stylex.props(styles.head, sheet && styles.headSheet);
  const titleProps = stylex.props(styles.title, hideTitle && reset.srOnly);
  const noteProps = stylex.props(styles.note);
  const bodyProps = stylex.props(sheet && styles.bodySheet);
  const footProps = stylex.props(styles.foot, sheet && styles.footSheet);

  // The thickest glass in the kit, and a filtered ancestor it must not be trapped inside.
  return portal(
    <div
      {...api.getBackdropProps()}
      {...scrimProps}
      ref={setNode}
      hidden={!mounted}
      className={cx('lnt-dialog__scrim', scrimProps.className)}
    >
      <div {...api.getPositionerProps()} {...positionerProps}>
        <div
          {...passthrough(rest)}
          {...api.getContentProps()}
          hidden={!mounted}
          {...rootProps}
          data-variant={variant}
          className={cx('lnt-dialog', rootProps.className, className)}
        >
          <div {...headProps} className={cx('lnt-dialog__head', headProps.className)}>
            <h2 {...api.getTitleProps()} {...titleProps} className={cx('lnt-dialog__title', titleProps.className)}>
              {title}
            </h2>
          </div>
          {note !== undefined && (
            <p {...api.getDescriptionProps()} {...noteProps} className={cx('lnt-dialog__note', noteProps.className)}>
              {note}
            </p>
          )}
          <div {...bodyProps} className={cx('lnt-dialog__body', bodyProps.className)}>{children}</div>
          {footer !== undefined && (
            <div {...footProps} className={cx('lnt-dialog__foot', footProps.className)}>{footer}</div>
          )}
        </div>
      </div>
    </div>,
  );
};
