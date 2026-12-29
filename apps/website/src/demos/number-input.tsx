import { NumberInput, type NumberValue } from '@burni-ui/react';
import { useState } from 'react';

const EUROS = {
  style: 'currency',
  currency: 'EUR',
} as const;

// The arrow keys step the value, and Shift steps it further.
export const Basic = () => {
  const [value, setValue] = useState('4');

  const change = (next: NumberValue) => {
    setValue(next.value);
  };

  return (
    <NumberInput
      label="Workers"
      min={1}
      max={16}
      value={value}
      onValueChange={change}
    />
  );
};

// formatOptions takes what Intl.NumberFormat takes.
export const Currency = () => {
  const [value, setValue] = useState('250');

  const change = (next: NumberValue) => {
    setValue(next.value);
  };

  return (
    <NumberInput
      label="Budget"
      formatOptions={EUROS}
      value={value}
      onValueChange={change}
    />
  );
};
