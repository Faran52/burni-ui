import {
  Button,
  ProgressLinear,
  Stack,
} from '@burni-ui/react';
import { useState } from 'react';

// The label names it, and the figure can be shown.
export const Basic = () => {
  return (
    <ProgressLinear
      label="Uploading"
      value={64}
      showValue
    />
  );
};

// No value means that nobody knows how long is left.
export const Indeterminate = () => {
  return <ProgressLinear label="Connecting" value={null} />;
};

const GIGABYTES = { style: 'unit', unit: 'gigabyte' } as const;

// It counts in any unit Intl.NumberFormat knows.
export const Units = () => {
  return (
    <ProgressLinear
      label="Storage"
      value={12}
      max={50}
      showValue
      formatOptions={GIGABYTES}
    />
  );
};

// Without a visible label it is still named.
export const HiddenLabel = () => {
  return (
    <ProgressLinear
      label="Reading progress"
      hideLabel
      value={30}
    />
  );
};

// The bar moves to each new value.
export const Controlled = () => {
  const [done, setDone] = useState(STEP);

  const advance = () => {
    setDone(done >= FULL ? 0 : done + STEP);
  };

  return (
    <Stack gap="md" align="stretch">
      <ProgressLinear
        label="Files checked"
        value={done}
        showValue
      />
      <div><Button size="sm" onClick={advance}>Check more</Button></div>
    </Stack>
  );
};

const FULL = 100;
const STEP = 20;
