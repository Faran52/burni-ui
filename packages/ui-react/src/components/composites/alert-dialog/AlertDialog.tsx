import { Button } from '@primitives/button/Button.tsx';

import { Dialog } from '@composites/dialog/Dialog.tsx';

import type { DialogSize } from '@composites/dialog/Dialog.tsx';
import type { Intent, PassthroughProps } from '@linteljs/design';
import type { FC, ReactNode } from 'react';

export interface AlertDialogProps extends PassthroughProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly onConfirm: () => void;
  readonly title: string;
  // Required: an alertdialog is announced whole, and the description is the half that says why.
  readonly description: string;
  // Name the action, never "OK": the button is read on its own by a screen reader.
  readonly confirmLabel: string;
  readonly cancelLabel?: string | undefined;
  // Momentary, while the confirm is in flight.
  readonly busy?: boolean | undefined;
  readonly busyLabel?: string | undefined;
  readonly intent?: Intent | undefined;
  readonly size?: DialogSize | undefined;
  // Anything the description alone cannot say: a list of what is about to go.
  readonly children?: ReactNode | undefined;
  readonly className?: string | undefined;
}

export const AlertDialog: FC<AlertDialogProps> = ({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  busy = false,
  busyLabel,
  intent = 'default',
  size = 'sm',
  children,
  className,
  ...rest
}) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      role="alertdialog"
      title={title}
      note={description}
      size={size}
      dismissable={!busy}
      className={className}
      {...rest}
      footer={(
        <>
          <Button
            variant="ghost"
            busy={busy}
            onClick={onClose}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={intent === 'destructive' ? 'destructive' : 'primary'}
            busy={busy}
            onClick={onConfirm}
          >
            {busy && busyLabel !== undefined ? busyLabel : confirmLabel}
          </Button>
        </>
      )}
    >
      {children}
    </Dialog>
  );
};
