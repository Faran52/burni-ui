import {
  Button,
  ButtonGroup,
  Stack,
} from '@burni-ui/react';
import { useState } from 'react';

const SAVE_MS = 1500;

// One primary button to a view. Everything beside it is subtle or ghost.
export const Variants = () => {
  return (
    <Stack
      direction="row"
      gap="sm"
      wrap
    >
      <Button variant="primary">Save changes</Button>
      <Button variant="subtle">Preview</Button>
      <Button variant="ghost">Cancel</Button>
    </Stack>
  );
};

// Small sits inside a toolbar or a table row.
export const Sizes = () => {
  return (
    <Stack
      direction="row"
      gap="sm"
      align="center"
    >
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
    </Stack>
  );
};

// For an action that cannot be undone.
export const Destructive = () => {
  return (
    <Stack
      direction="row"
      gap="sm"
      wrap
    >
      <Button variant="destructive">Delete run</Button>
      <Button variant="ghost" intent="destructive">Remove</Button>
    </Stack>
  );
};

// A busy button keeps its place and its focus, and ignores clicks until the work is done.
export const Busy = () => {
  const [busy, setBusy] = useState(false);

  const save = () => {
    setBusy(true);

    setTimeout(() => {
      setBusy(false);
    }, SAVE_MS);
  };

  return (
    <Button
      variant="primary"
      busy={busy}
      onClick={save}
    >
      Save
    </Button>
  );
};

// With an address it is a link, and keeps the look of a button.
export const AsLink = () => {
  return (
    <Stack
      direction="row"
      gap="sm"
      wrap
    >
      <Button variant="primary" href="#/components/link-overlay">Read about links</Button>
      <Button href="https://zagjs.com" target="_blank">Visit Zag</Button>
    </Stack>
  );
};

// Buttons that end the same task go in a group, with the primary one last.
export const Together = () => {
  return (
    <ButtonGroup label="Finish">
      <Button variant="ghost">Back</Button>
      <Button variant="primary">Publish</Button>
    </ButtonGroup>
  );
};
