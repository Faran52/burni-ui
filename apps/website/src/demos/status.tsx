import { Stack, Status } from '@burni-ui/react';

// Colour never carries the meaning alone: the words do.
export const Tones = () => {
  return (
    <Stack gap="sm" align="start">
      <Status tone="neutral">Waiting</Status>
      <Status tone="success">Passed</Status>
      <Status tone="warn">Slow</Status>
      <Status tone="error">Failed</Status>
    </Stack>
  );
};
