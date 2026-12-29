import { Listbox } from '@burni-ui/react';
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
  const [value, setValue] = useState<readonly string[]>(['pear']);

  return (
    <Listbox
      label="Fruit"
      options={FRUIT}
      value={value}
      onValueChange={setValue}
    />
  );
};

export const Multiple = () => {
  const [value, setValue] = useState<readonly string[]>(['apple', 'plum']);

  return (
    <Listbox
      label="Fruits"
      selectionMode="multiple"
      options={FRUIT}
      value={value}
      onValueChange={setValue}
    />
  );
};
