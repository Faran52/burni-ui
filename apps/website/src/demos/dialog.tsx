import { Button, Dialog } from '@burni-ui/react';
import { useState } from 'react';

// Escape, the close button and a click outside all close it, and focus goes back to the button.
export const Basic = () => {
  const [open, setOpen] = useState(false);

  const show = () => {
    setOpen(true);
  };

  const hide = () => {
    setOpen(false);
  };

  return (
    <>
      <Button onClick={show}>Rename project</Button>
      <Dialog
        open={open}
        onClose={hide}
        title="Rename project"
        note="Links to the old name keep working."
        footer={<Button variant="primary" onClick={hide}>Done</Button>}
      >
        The new name shows everywhere at once.
      </Dialog>
    </>
  );
};

// Turn dismissal off when leaving halfway would lose work.
export const NotDismissable = () => {
  const [open, setOpen] = useState(false);

  const show = () => {
    setOpen(true);
  };

  const hide = () => {
    setOpen(false);
  };

  return (
    <>
      <Button onClick={show}>Import data</Button>
      <Dialog
        open={open}
        onClose={hide}
        title="Importing"
        dismissable={false}
        footer={<Button onClick={hide}>Stop import</Button>}
      >
        Keep this window open until it finishes.
      </Dialog>
    </>
  );
};
