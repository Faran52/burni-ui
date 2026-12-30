import { Button } from '../../general/button/Button.tsx';
import { Dialog, type DialogSize } from '../dialog/Dialog.tsx';

import type { Intent, PassthroughProps } from '@burni-ui/design';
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
  readonly dismissable?: boolean | undefined;
  readonly intent?: Intent | undefined;
  readonly size?: DialogSize | undefined;
  // Anything the description alone cannot say: a list of what is about to go.
  readonly children?: ReactNode;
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
  dismissable = true,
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
      dismissable={dismissable && !busy}
      className={className}
      {...rest}
      footer={(
        <>
          <Button
            variant="subtle"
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
