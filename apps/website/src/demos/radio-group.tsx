import { RadioGroup } from '@burni-ui/react';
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

export const Basic = () => {
  const [value, setValue] = useState<string | null>('apple');

  return (
    <RadioGroup
      label="Fruit"
      options={FRUIT}
      value={value}
      onValueChange={setValue}
    />
  );
};

export const Horizontal = () => {
  const [value, setValue] = useState<string | null>('plum');

  return (
    <RadioGroup
      label="Fruit in a row"
      orientation="horizontal"
      options={FRUIT}
      value={value}
      onValueChange={setValue}
    />
  );
};
