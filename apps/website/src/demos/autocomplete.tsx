import { Autocomplete } from '@burni-ui/react';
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
  const [value, setValue] = useState<string | null>(null);

  return (
    <Autocomplete
      label="Fruit"
      placeholder="Type a fruit"
      options={FRUIT}
      value={value}
      onValueChange={setValue}
    />
  );
};

// Lets the reader keep what they typed when nothing matches.
export const AllowCustom = () => {
  const [value, setValue] = useState<string | null>(null);

  return (
    <Autocomplete
      label="Any fruit"
      allowCustom
      options={FRUIT}
      value={value}
      onValueChange={setValue}
    />
  );
};
