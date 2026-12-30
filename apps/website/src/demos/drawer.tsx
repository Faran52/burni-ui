import {
  Button,
  Drawer,
  Input,
  Stack,
  Textarea,
} from '@burni-ui/react';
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

// From the top edge, for news about the whole page.
export const Top = () => {
  const [open, setOpen] = useState(false);

  const show = () => {
    setOpen(true);
  };

  const hide = () => {
    setOpen(false);
  };

  return (
    <>
      <Button onClick={show}>What is new</Button>
      <Drawer
        open={open}
        onClose={hide}
        side="top"
        title="What is new"
      >
        Runs can be shared, and reports leave as files.
      </Drawer>
    </>
  );
};

// A form that would crowd the page. The footer stays in view.
export const WithForm = () => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');

  const show = () => {
    setOpen(true);
  };

  const hide = () => {
    setOpen(false);
  };

  return (
    <>
      <Button onClick={show}>New project</Button>
      <Drawer
        open={open}
        onClose={hide}
        size="lg"
        title="New project"
        footer={(
          <>
            <Button variant="ghost" onClick={hide}>Cancel</Button>
            <Button variant="primary" onClick={hide}>Create</Button>
          </>
        )}
      >
        <Stack gap="md" align="stretch">
          <Input
            label="Name"
            value={name}
            onValueChange={setName}
          />
          <Textarea
            label="Notes"
            value={notes}
            onValueChange={setNotes}
          />
        </Stack>
      </Drawer>
    </>
  );
};
