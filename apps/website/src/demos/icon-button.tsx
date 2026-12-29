import { IconButton, Stack } from '@burni-ui/react';
import { useState } from 'react';

// The label is the accessible name, and the tooltip shows it.
export const Basic = () => {
  return <IconButton label="Close">✕</IconButton>;
};

export const Variants = () => {
  return (
    <Stack direction="row" gap="sm">
      <IconButton label="Add" variant="primary">+</IconButton>
      <IconButton label="Add" variant="subtle">+</IconButton>
      <IconButton label="Add" variant="ghost">+</IconButton>
    </Stack>
  );
};

// Pressed makes it a toggle.
export const Pressed = () => {
  const [starred, setStarred] = useState(false);

  const toggle = () => {
    setStarred(!starred);
  };

  return (
    <IconButton
      label="Star this run"
      pressed={starred}
      onClick={toggle}
    >
      ★
    </IconButton>
  );
};
