import { Avatar, Stack } from '@burni-ui/react';

// Without a picture it shows initials.
export const Sizes = () => {
  return (
    <Stack
      direction="row"
      gap="sm"
      align="center"
    >
      <Avatar name="Ada Lovelace" size="sm" />
      <Avatar name="Ada Lovelace" size="md" />
      <Avatar name="Ada Lovelace" size="lg" />
    </Stack>
  );
};

const PORTRAIT = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#7aa5d8"/><circle cx="40" cy="32" r="14" fill="#fff"/><circle cx="40" cy="78" r="28" fill="#fff"/></svg>')}`;

// The initials stand in until the picture arrives, and stay if it never does.
export const Picture = () => {
  return (
    <Stack direction="row" gap="sm">
      <Avatar
        name="Ada Lovelace"
        size="lg"
        src={PORTRAIT}
      />
      <Avatar
        name="Alan Turing"
        size="lg"
        src="missing.png"
      />
    </Stack>
  );
};

// Anything can take the place of the initials.
export const Fallback = () => {
  return (
    <Avatar
      name="Build robot"
      size="lg"
      fallback="⚙"
    />
  );
};

// Beside a name and a role, as in a list of members.
export const BesideName = () => {
  return (
    <Stack direction="row" gap="sm">
      <Avatar name="Grace Hopper" />
      <Stack gap="xs">
        <strong>Grace Hopper</strong>
        <span>Owner</span>
      </Stack>
    </Stack>
  );
};
