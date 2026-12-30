import { RadioGroup, Stack } from '@burni-ui/react';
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

// The arrow keys move the choice.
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

// In a row, when the labels are short.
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

const SPEEDS = [
  { value: 'standard', label: 'Standard' },
  { value: 'express', label: 'Express' },
  {
    value: 'night',
    label: 'Overnight',
    disabled: true,
  },
];

// Nothing is chosen at first. An error says what to do.
export const HintAndError = () => {
  const [value, setValue] = useState<string | null>(null);
  return (
    <RadioGroup
      label="Delivery"
      required
      options={SPEEDS}
      value={value}
      onValueChange={setValue}
      hint="Overnight is not offered here."
      error={value === null ? 'Choose how fast it should arrive.' : undefined}
    />
  );
};

// The choice can be read, and not changed.
export const ReadOnlyAndDisabled = () => {
  const [value, setValue] = useState<string | null>('pear');
  return (
    <Stack gap="lg">
      <RadioGroup
        label="Read only"
        readOnly
        orientation="horizontal"
        options={FRUIT}
        value={value}
        onValueChange={setValue}
      />
      <RadioGroup
        label="Disabled"
        disabled
        orientation="horizontal"
        options={FRUIT}
        value={value}
        onValueChange={setValue}
      />
    </Stack>
  );
};
