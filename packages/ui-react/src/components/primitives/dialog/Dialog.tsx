import {
  cx,
  dialogStyles as styles,
  passthrough,
  popOpen,
  reset,
  surface,
} from '@linteljs/ui';
import * as stylex from '@stylexjs/stylex';
import * as dialog from '@zag-js/dialog';
import { normalizeProps, useMachine } from '@zag-js/react';
import {
  useEffect,
  useId,
  useRef,
} from 'react';

import { portal } from '@utils/portalUtils.tsx';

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
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (api.open) {
      popOpen(panelRef.current);
    }
  }, [api.open]);

  const scrimProps = stylex.props(styles.scrim);
  const rootProps = stylex.props(
    surface.glass,
    flat && surface.flat,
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
    <div {...api.getBackdropProps()} {...scrimProps} className={cx('lnt-dialog__scrim', scrimProps.className)}>
      <div {...api.getPositionerProps()}>
        <div
          ref={panelRef}
          {...passthrough(rest)}
          {...api.getContentProps()}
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
