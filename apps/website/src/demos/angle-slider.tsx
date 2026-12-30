import { AngleSlider } from '@burni-ui/react';
import { useState } from 'react';

const CORNER = 135;
const RIGHT = 90;
const STEP = 45;

const degrees = (value: number): string => {
  return `${String(value)}°`;
};

// Drag the dial, or use the arrow keys.
export const Basic = () => {
  const [value, setValue] = useState(CORNER);

  return (
    <AngleSlider
      label="Gradient angle"
      value={value}
      onValueChange={setValue}
      formatValue={degrees}
    />
  );
};

// A step makes the dial stop at round values.
export const Steps = () => {
  const [value, setValue] = useState(RIGHT);

  return (
    <AngleSlider
      label="Shadow direction"
      step={STEP}
      value={value}
      onValueChange={setValue}
      formatValue={degrees}
      hint="In steps of 45 degrees."
    />
  );
};

// onValueCommit fires once, when the thumb is let go.
export const Commit = () => {
  const [value, setValue] = useState(CORNER);
  const [saved, setSaved] = useState(CORNER);

  return (
    <AngleSlider
      label="Rotation"
      value={value}
      onValueChange={setValue}
      onValueCommit={setSaved}
      formatValue={degrees}
      hint={`Saved at ${degrees(saved)}`}
    />
  );
};

// It keeps its value and cannot be turned.
export const Disabled = () => {
  const [value, setValue] = useState(CORNER);

  return (
    <AngleSlider
      label="Rotation"
      disabled
      value={value}
      onValueChange={setValue}
      formatValue={degrees}
    />
  );
};
