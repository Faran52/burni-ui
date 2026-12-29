import { ProgressCircular, Stack } from '@burni-ui/react';

export const Basic = () => {
  return (
    <Stack
      direction="row"
      gap="lg"
      align="center"
    >
      <ProgressCircular
        label="Uploading"
        value={64}
        showValue
      />
      <ProgressCircular label="Connecting" value={null} />
    </Stack>
  );
};
