import {
  Badge,
  Card,
  Stack,
} from '@burni-ui/react';

// Five tones. The words still carry the meaning.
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

// The title holds the long form of what had to be shortened.
export const Shortened = () => {
  return <Badge title="Version 2.14.0, from 9 March">2.14</Badge>;
};

// In the corner of a card, where an action would go.
export const InCard = () => {
  return <Card title="Website" action={<Badge tone="success">Live</Badge>}>Last changed on Friday.</Card>;
};
