import {
  Avatar,
  Skeleton,
  Stack,
  Switch,
} from '@burni-ui/react';
import { useState } from 'react';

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

// A last line that stops short reads as a paragraph.
export const Paragraph = () => {
  return (
    <Stack gap="sm" align="start">
      <Skeleton />
      <Skeleton />
      <Skeleton width="60%" />
    </Stack>
  );
};

// The words take the skeleton’s place without moving what is around them.
export const Loading = () => {
  const [loading, setLoading] = useState(true);
  return (
    <Stack gap="md" align="stretch">
      <Switch
        label="Loading"
        showLabel
        checked={loading}
        onCheckedChange={setLoading}
      />
      <Stack direction="row" gap="md">
        {loading
          ? (
              <Skeleton
                width="40px"
                height="40px"
                round
              />
            )
          : <Avatar name="Ada Lovelace" size="lg" />}
        {loading ? <Skeleton width="120px" height="12px" /> : <span>Ada Lovelace</span>}
      </Stack>
    </Stack>
  );
};
