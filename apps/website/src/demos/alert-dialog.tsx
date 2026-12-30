import {
  AlertDialog,
  Button,
  Stack,
} from '@burni-ui/react';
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

// Busy holds the dialog open while the work is going on.
export const Busy = () => {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const show = () => {
    setOpen(true);
  };

  const hide = () => {
    setOpen(false);
  };

  const publish = () => {
    setBusy(true);

    setTimeout(() => {
      setBusy(false);
      setOpen(false);
    }, PUBLISH_MS);
  };

  return (
    <>
      <Button onClick={show}>Publish</Button>
      <AlertDialog
        open={open}
        onClose={hide}
        onConfirm={publish}
        busy={busy}
        busyLabel="Publishing"
        title="Publish this version?"
        description="Everyone with the link sees it at once."
        confirmLabel="Publish"
      />
    </>
  );
};

const PUBLISH_MS = 1500;

// List what is about to go when the description cannot.
export const WithList = () => {
  const [open, setOpen] = useState(false);

  const show = () => {
    setOpen(true);
  };

  const hide = () => {
    setOpen(false);
  };

  return (
    <>
      <Button onClick={show}>Clear old runs</Button>
      <AlertDialog
        open={open}
        onClose={hide}
        onConfirm={hide}
        intent="destructive"
        title="Delete three runs?"
        description="Their logs go with them."
        cancelLabel="Keep them"
        confirmLabel="Delete runs"
      >
        <Stack gap="xs">
          {RUNS
            .map((run) => {
              return <span key={run}>{run}</span>;
            })}
        </Stack>
      </AlertDialog>
    </>
  );
};

const RUNS = [
  'Run 4126',
  'Run 4127',
  'Run 4128',
];
