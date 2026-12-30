import {
  Button,
  FloatingPanel,
  Input,
  Stack,
} from '@burni-ui/react';
import { useState } from 'react';

const TOP_START = {
  x: 24,
  y: 96,
};

const SMALL = {
  width: 300,
  height: 140,
};

const FIXED = {
  width: 280,
  height: 120,
};

// Drag it by its title, size it by its edges, or move it with the arrow keys. The page stays in use.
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
      <Button onClick={show}>Build log</Button>
      <FloatingPanel
        open={open}
        onClose={hide}
        title="Build log"
      >
        Twelve of forty files are done.
      </FloatingPanel>
    </>
  );
};

// It opens in the middle of the screen unless it is given a place.
export const Placed = () => {
  const [open, setOpen] = useState(false);
  const [find, setFind] = useState('');

  const show = () => {
    setOpen(true);
  };

  const hide = () => {
    setOpen(false);
  };

  return (
    <>
      <Button onClick={show}>Find</Button>
      <FloatingPanel
        open={open}
        onClose={hide}
        title="Find"
        defaultPosition={TOP_START}
        defaultSize={SMALL}
      >
        <Stack gap="md">
          <Input
            label="Find in the page"
            value={find}
            onValueChange={setFind}
          />
        </Stack>
      </FloatingPanel>
    </>
  );
};

// A panel of one size has nothing to minimise or maximise.
export const FixedSize = () => {
  const [open, setOpen] = useState(false);

  const show = () => {
    setOpen(true);
  };

  const hide = () => {
    setOpen(false);
  };

  return (
    <>
      <Button onClick={show}>Shortcuts</Button>
      <FloatingPanel
        open={open}
        onClose={hide}
        title="Shortcuts"
        resizable={false}
        closeOnEscape
        defaultSize={FIXED}
      >
        Press Escape to close this one.
      </FloatingPanel>
    </>
  );
};
