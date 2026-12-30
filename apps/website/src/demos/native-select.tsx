import { NativeSelect, Stack } from '@burni-ui/react';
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

// The list that opens is the one of the system.
export const Basic = () => {
  const [value, setValue] = useState('pear');

  return (
    <NativeSelect
      label="Fruit"
      options={FRUIT}
      value={value}
      onValueChange={setValue}
    />
  );
};

const ZONES = [
  {
    value: 'lhe',
    label: 'Lahore',
    group: 'Asia',
  },
  {
    value: 'tyo',
    label: 'Tokyo',
    group: 'Asia',
  },
  {
    value: 'lis',
    label: 'Lisbon',
    group: 'Europe',
  },
  {
    value: 'ath',
    label: 'Athens',
    group: 'Europe',
    disabled: true,
  },
];

// Options that share a group sit under its heading.
export const Grouped = () => {
  const [value, setValue] = useState('lhe');
  return (
    <NativeSelect
      label="Time zone"
      options={ZONES}
      value={value}
      onValueChange={setValue}
    />
  );
};

// The hint explains. An error says what to do, and marks the field invalid.
export const HintAndError = () => {
  const [value, setValue] = useState<string | null>(null);
  return (
    <NativeSelect
      label="Fruit of the day"
      placeholder="Choose a fruit"
      options={FRUIT}
      value={value}
      onValueChange={setValue}
      hint="It changes every morning."
      error={value === null ? 'Choose one to go on.' : undefined}
    />
  );
};

// The small size, and one that cannot be changed.
export const SmallAndDisabled = () => {
  const [value, setValue] = useState('plum');
  return (
    <Stack gap="md" align="stretch">
      <NativeSelect
        label="Small"
        size="sm"
        options={FRUIT}
        value={value}
        onValueChange={setValue}
      />
      <NativeSelect
        label="Disabled"
        disabled
        options={FRUIT}
        value={value}
        onValueChange={setValue}
      />
    </Stack>
  );
};
