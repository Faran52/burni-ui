import { Button, Drawer } from '@burni-ui/react';
import { useState } from 'react';

// Escape, the close button, a press outside and a swipe of its head all close it.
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
      <Button onClick={show}>Run details</Button>
      <Drawer
        open={open}
        onClose={hide}
        title="Run details"
        note="Started four minutes ago."
      >
        Twelve of forty files are done.
      </Drawer>
    </>
  );
};

// Navigation belongs at the start of the page, and follows the reading direction.
export const Start = () => {
  const [open, setOpen] = useState(false);

  const show = () => {
    setOpen(true);
  };

  const hide = () => {
    setOpen(false);
  };

  return (
    <>
      <Button onClick={show}>Browse projects</Button>
      <Drawer
        open={open}
        onClose={hide}
        side="start"
        size="sm"
        title="Projects"
      >
        Everything you opened this week.
      </Drawer>
    </>
  );
};

// A sheet from the bottom is as tall as what it holds, and shows a grip to drag it away by.
export const Bottom = () => {
  const [open, setOpen] = useState(false);

  const show = () => {
    setOpen(true);
  };

  const hide = () => {
    setOpen(false);
  };

  return (
    <>
      <Button onClick={show}>Share</Button>
      <Drawer
        open={open}
        onClose={hide}
        side="bottom"
        title="Share this run"
        footer={<Button variant="primary" onClick={hide}>Done</Button>}
      >
        Anyone with the link can read it.
      </Drawer>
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
      <Drawer
        open={open}
        onClose={hide}
        title="Importing"
        dismissable={false}
        footer={<Button onClick={hide}>Stop import</Button>}
      >
        Keep this open until it finishes.
      </Drawer>
    </>
  );
};
