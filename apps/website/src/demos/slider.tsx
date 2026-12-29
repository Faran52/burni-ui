import { Slider } from '@burni-ui/react';
import { useState } from 'react';

const MIDDLE = 50;
const TEXT_SIZE = 16;

export const Basic = () => {
  const [value, setValue] = useState(MIDDLE);

  return (
    <Slider
      label="Volume"
      value={value}
      onChange={setValue}
    />
  );
};

export const Steps = () => {
  const [value, setValue] = useState(TEXT_SIZE);

  return (
    <Slider
      label="Text size"
      min={12}
      max={24}
      step={2}
      value={value}
      onChange={setValue}
      hint="From 12 to 24 pixels."
    />
  );
};
