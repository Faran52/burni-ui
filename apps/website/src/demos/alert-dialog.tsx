import { AlertDialog, Button } from '@burni-ui/react';
import { useState } from 'react';

// Focus starts on Cancel, so a stray Enter deletes nothing.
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
      <Button variant="destructive" onClick={show}>Delete project</Button>
      <AlertDialog
        open={open}
        onClose={hide}
        onConfirm={hide}
        intent="destructive"
        title="Delete this project?"
        description="Its runs and settings go with it."
        confirmLabel="Delete"
      />
    </>
  );
};
