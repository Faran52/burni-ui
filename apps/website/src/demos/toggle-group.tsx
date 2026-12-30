import { ToggleGroup } from '@burni-ui/react';
import { useState } from 'react';

const FRUIT = [
  {
    value: 'apple',
    label: 'Apple',
  },
  {
    value: 'pear',
    label: 'Pear',
  },
  {
    value: 'plum',
    label: 'Plum',
  },
];

// One at a time. Press it again to turn it off.
export const Single = () => {
  const [value, setValue] = useState<readonly string[]>(['apple']);

  return (
    <ToggleGroup
      label="Fruit"
      items={FRUIT}
      value={value}
      onValueChange={setValue}
    />
  );
};

// Each one turns on and off by itself.
export const Multiple = () => {
  const [value, setValue] = useState<readonly string[]>(['apple', 'pear']);

  return (
    <ToggleGroup
      label="Fruits"
      multiple
      items={FRUIT}
      value={value}
      onValueChange={setValue}
    />
  );
};

const SIDES = [
  { value: 'left', label: 'Left' },
  { value: 'center', label: 'Centre' },
  {
    value: 'right',
    label: 'Right',
    disabled: true,
  },
];

// Not deselectable, one of them is always on.
export const AlwaysOne = () => {
  const [value, setValue] = useState<readonly string[]>(['left']);
  return (
    <ToggleGroup
      label="Alignment"
      deselectable={false}
      items={SIDES}
      value={value}
      onValueChange={setValue}
    />
  );
};

// In a column, for a narrow space.
export const Vertical = () => {
  const [value, setValue] = useState<readonly string[]>(['pear']);
  return (
    <ToggleGroup
      label="Fruit in a column"
      orientation="vertical"
      items={FRUIT}
      value={value}
      onValueChange={setValue}
    />
  );
};

// The hint explains. An error says what to do, and marks the group invalid.
export const HintAndError = () => {
  const [value, setValue] = useState<readonly string[]>([]);
  return (
    <ToggleGroup
      label="Fruit basket"
      multiple
      items={FRUIT}
      value={value}
      onValueChange={setValue}
      hint="As many as you like."
      error={value.length === 0 ? 'Choose at least one.' : undefined}
    />
  );
};
