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
