import {
  Card,
  Stack,
  Status,
} from '@burni-ui/react';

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

// A mark in front, when the words alone are easy to miss.
export const WithIcon = () => {
  return (
    <Stack gap="sm" align="start">
      <Status tone="success" icon="✓">Passed</Status>
      <Status tone="error" icon="✕">Failed</Status>
    </Stack>
  );
};

// In the corner of a card, where an action would go.
export const InCard = () => {
  return (
    <Card title="Nightly build" action={<Status tone="warn">Slow</Status>}>
      It took 12 minutes, twice as long as usual.
    </Card>
  );
};
