import { IconButton, Stack } from '@burni-ui/react';
import { useState } from 'react';

// The label is the accessible name, and the tooltip shows it.
export const Basic = () => {
  return <IconButton label="Close">✕</IconButton>;
};

// The same variants as Button. Ghost is the usual one.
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

// Small sits inside a row or a field.
export const Sizes = () => {
  return (
    <Stack direction="row" gap="sm">
      <IconButton
        label="Search, small"
        size="sm"
        variant="subtle"
      >
        ⌕
      </IconButton>
      <IconButton
        label="Search, medium"
        size="md"
        variant="subtle"
      >
        ⌕
      </IconButton>
    </Stack>
  );
};

// With an address it is a link.
export const AsLink = () => {
  return (
    <IconButton
      label="About Button"
      variant="subtle"
      href="#/components/button"
    >
      →
    </IconButton>
  );
};

// Turn the tooltip off where the name is already beside the button.
export const NameBeside = () => {
  return (
    <Stack direction="row" gap="xs">
      <IconButton
        label="Add a member"
        variant="subtle"
        hideTooltip
      >
        +
      </IconButton>
      <span>Add a member</span>
    </Stack>
  );
};
