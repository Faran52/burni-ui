import {
  Card,
  LinkOverlay,
  Stack,
} from '@burni-ui/react';

// The whole card follows the link, and a screen reader hears only its text.
export const Basic = () => {
  return (
    <Card>
      <LinkOverlay href="#/components/card">Read about Card</LinkOverlay>
    </Card>
  );
};

// An external link opens in a new tab.
export const External = () => {
  return (
    <Card>
      <LinkOverlay href="https://github.com/Faran52/burni-ui" external>See the source</LinkOverlay>
    </Card>
  );
};

// Anything can stand beside the link, and the whole surface still follows it.
export const WithDetail = () => {
  return (
    <Card title="Guide">
      <Stack gap="xs">
        <LinkOverlay href="#/guides/theming">Theming</LinkOverlay>
        <span>Colours, corners and type, set in one place.</span>
      </Stack>
    </Card>
  );
};
