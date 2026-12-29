import { Skeleton, Stack } from '@burni-ui/react';

// Match the shape of what is coming.
export const Basic = () => {
  return (
    <Stack
      direction="row"
      gap="md"
      align="center"
    >
      <Skeleton
        width="40px"
        height="40px"
        round
      />
      <Stack gap="sm">
        <Skeleton width="180px" height="12px" />
        <Skeleton width="120px" height="12px" />
      </Stack>
    </Stack>
  );
};
