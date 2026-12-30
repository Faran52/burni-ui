import { Slider } from '@burni-ui/react';
import { useState } from 'react';

const MIDDLE = 50;
const TEXT_SIZE = 16;

// Drag the thumb, or use the arrow keys.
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

// A step makes it stop at round values.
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

const percent = (value: number): string => {
  return `${String(value)}%`;
};

// The figure is printed only when you say how to write it.
export const Format = () => {
  const [value, setValue] = useState(MIDDLE);
  return (
    <Slider
      label="Opacity"
      formatValue={percent}
      value={value}
      onChange={setValue}
    />
  );
};

// onCommit fires once, when the thumb is let go, which is the moment to save.
export const Commit = () => {
  const [value, setValue] = useState(MIDDLE);
  const [saved, setSaved] = useState(MIDDLE);
  return (
    <Slider
      label="Brightness"
      value={value}
      onChange={setValue}
      onCommit={setSaved}
      hint={`Saved at ${String(saved)}.`}
    />
  );
};

const LIMIT = 80;

// An error says what to change.
export const Invalid = () => {
  const [value, setValue] = useState(LOUD);
  return (
    <Slider
      label="Alarm volume"
      value={value}
      onChange={setValue}
      error={value > LIMIT ? 'Keep it at 80 or less.' : undefined}
    />
  );
};

const LOUD = 90;

// It keeps its value and cannot be moved.
export const Disabled = () => {
  const [value, setValue] = useState(MIDDLE);
  return (
    <Slider
      label="Microphone"
      disabled
      value={value}
      onChange={setValue}
    />
  );
};
