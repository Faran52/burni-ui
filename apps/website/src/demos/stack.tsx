import { Badge, Stack } from '@burni-ui/react';

export const Column = () => {
  return (
    <Stack gap="sm" align="start">
      <Badge>First</Badge>
      <Badge>Second</Badge>
      <Badge>Third</Badge>
    </Stack>
  );
};

// Wrap lets a row run on to the next line when it is out of room.
export const Row = () => {
  return (
    <Stack
      direction="row"
      gap="md"
      wrap
    >
      <Badge>First</Badge>
      <Badge>Second</Badge>
      <Badge>Third</Badge>
    </Stack>
  );
};
