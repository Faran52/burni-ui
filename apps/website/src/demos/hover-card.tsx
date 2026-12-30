import {
  Avatar,
  HoverCard,
  Stack,
} from '@burni-ui/react';

// It opens on hover and on focus. Never put the only copy of something in it.
export const Basic = () => {
  return <HoverCard trigger={<a href="#/components/hover-card">Run 4128</a>}>Passed in 4 minutes.</HoverCard>;
};

// Enough about a person to decide whether to follow the link.
export const Person = () => {
  return (
    <HoverCard trigger={<a href="#/components/avatar">Ada Lovelace</a>}>
      <Stack direction="row" gap="md">
        <Avatar name="Ada Lovelace" size="lg" />
        <Stack gap="xs">
          <strong>Ada Lovelace</strong>
          <span>Twelve runs this week</span>
        </Stack>
      </Stack>
    </HoverCard>
  );
};

// It can open on any side of the link.
export const Placement = () => {
  return (
    <Stack direction="row" gap="lg">
      <HoverCard placement="top" trigger={<a href="#/components/hover-card">Above</a>}>Over the link.</HoverCard>
      <HoverCard placement="right" trigger={<a href="#/components/popover">Beside</a>}>At its end.</HoverCard>
    </Stack>
  );
};
