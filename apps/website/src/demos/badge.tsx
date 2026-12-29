import { Badge, Stack } from '@burni-ui/react';

export const Tones = () => {
  return (
    <Stack
      direction="row"
      gap="sm"
      wrap
    >
      <Badge>Draft</Badge>
      <Badge tone="info">New</Badge>
      <Badge tone="success">Live</Badge>
      <Badge tone="warn">Ending</Badge>
      <Badge tone="error">Failed</Badge>
    </Stack>
  );
};
