import {
  Button,
  ProgressCircular,
  Stack,
} from '@burni-ui/react';
import { useState } from 'react';

// With a value, and without one when nobody knows how long is left.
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

// Size and thickness are in pixels.
export const Sizes = () => {
  return (
    <Stack
      direction="row"
      gap="lg"
      align="center"
    >
      <ProgressCircular
        label="Small"
        size={32}
        thickness={3}
        value={25}
      />
      <ProgressCircular
        label="Medium"
        size={56}
        thickness={5}
        value={50}
      />
      <ProgressCircular
        label="Large"
        size={88}
        thickness={8}
        value={75}
        showValue
      />
    </Stack>
  );
};

// The ring moves to each new value.
export const Controlled = () => {
  const [done, setDone] = useState(STEP);

  const advance = () => {
    setDone(done >= FULL ? 0 : done + STEP);
  };

  return (
    <Stack
      direction="row"
      gap="lg"
      align="center"
    >
      <ProgressCircular
        label="Profile"
        value={done}
        showValue
      />
      <Button size="sm" onClick={advance}>Add a detail</Button>
    </Stack>
  );
};

const FULL = 100;
const STEP = 20;
