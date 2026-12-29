import { SegmentedControl } from '@burni-ui/react';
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
  const [value, setValue] = useState('apple');

  return (
    <SegmentedControl
      label="Fruit"
      options={FRUIT}
      value={value}
      onChange={setValue}
    />
  );
};

// Fill takes the whole width, in equal parts.
export const Fill = () => {
  const [value, setValue] = useState('pear');

  return (
    <SegmentedControl
      label="Fruit, full width"
      fill
      options={FRUIT}
      value={value}
      onChange={setValue}
    />
  );
};
