import { Spinner, Stack } from '@burni-ui/react';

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
