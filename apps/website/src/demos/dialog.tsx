import {
  Button,
  Dialog,
  type DialogSize,
  Input,
  Stack,
} from '@burni-ui/react';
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

// A short form, with its buttons in the footer.
export const WithForm = () => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('burni-ui');

  const show = () => {
    setOpen(true);
  };

  const hide = () => {
    setOpen(false);
  };

  return (
    <>
      <Button onClick={show}>Edit project</Button>
      <Dialog
        open={open}
        onClose={hide}
        title="Edit project"
        footer={(
          <>
            <Button variant="ghost" onClick={hide}>Cancel</Button>
            <Button variant="primary" onClick={hide}>Save</Button>
          </>
        )}
      >
        <Input
          label="Name"
          value={name}
          onValueChange={setName}
        />
      </Dialog>
    </>
  );
};

// Three widths. Pick the smallest that holds the content.
export const Sizes = () => {
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState<DialogSize>('sm');

  const hide = () => {
    setOpen(false);
  };

  return (
    <>
      <Stack direction="row" gap="sm">
        {SIZES
          .map((name) => {
            return (
              <Button
                key={name}
                onClick={() => {
                  setSize(name);
                  setOpen(true);
                }}
              >
                {name}
              </Button>
            );
          })}
      </Stack>
      <Dialog
        open={open}
        onClose={hide}
        size={size}
        title="Shortcuts"
      >
        Press the question mark on any page to see them all.
      </Dialog>
    </>
  );
};

const SIZES = [
  'sm',
  'md',
  'lg',
] as const;
