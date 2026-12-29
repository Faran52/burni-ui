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
