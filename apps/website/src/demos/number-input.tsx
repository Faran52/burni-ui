import {
  NumberInput,
  type NumberValue,
  Stack,
} from '@burni-ui/react';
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

// A step can be a fraction.
export const Decimals = () => {
  const [value, setValue] = useState('0.7');

  const change = (next: NumberValue) => {
    setValue(next.value);
  };

  return (
    <NumberInput
      label="Temperature"
      min={0}
      max={2}
      step={0.1}
      value={value}
      onValueChange={change}
    />
  );
};

// The hint explains. An error says what to do, and marks the field invalid.
export const HintAndError = () => {
  const [value, setValue] = useState('40');

  const change = (next: NumberValue) => {
    setValue(next.value);
  };

  return (
    <NumberInput
      label="Seats"
      allowOverflow
      clampValueOnBlur={false}
      max={MOST}
      value={value}
      onValueChange={change}
      hint="Your plan has 25."
      error={Number(value) > MOST ? 'Choose 25 or fewer.' : undefined}
    />
  );
};

const MOST = 25;

// Small, read only and disabled.
export const States = () => {
  const [value, setValue] = useState('8');

  const change = (next: NumberValue) => {
    setValue(next.value);
  };

  return (
    <Stack gap="md" align="stretch">
      <NumberInput
        label="Small"
        size="sm"
        value={value}
        onValueChange={change}
      />
      <NumberInput
        label="Read only"
        readOnly
        value={value}
        onValueChange={change}
      />
      <NumberInput
        label="Disabled"
        disabled
        value={value}
        onValueChange={change}
      />
    </Stack>
  );
};
