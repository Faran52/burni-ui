import { Spinner, Stack } from '@burni-ui/react';

// Four sizes, from beside a word to the middle of a page.
export const Sizes = () => {
  return (
    <Stack
      direction="row"
      gap="md"
      align="center"
    >
      <Spinner size="sm" label="Loading" />
      <Spinner size="md" label="Loading" />
      <Spinner size="lg" label="Loading" />
      <Spinner size="xl" label="Loading" />
    </Stack>
  );
};

// Beside words that already say it, leave the label off.
export const BesideText = () => {
  return (
    <Stack
      direction="row"
      gap="sm"
      align="center"
    >
      <Spinner size="sm" />
      <span>Checking the address</span>
    </Stack>
  );
};

// A glyph in the middle says what is being waited for.
export const WithGlyph = () => {
  return <Spinner size="xl" label="Uploading">↑</Spinner>;
};
