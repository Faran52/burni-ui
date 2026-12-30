import { Select, Stack } from '@burni-ui/react';
import { useState } from 'react';

const REGIONS = [
  {
    value: 'fra',
    label: 'Frankfurt',
    group: 'Europe',
  },
  {
    value: 'lon',
    label: 'London',
    group: 'Europe',
  },
  {
    value: 'iad',
    label: 'Virginia',
    group: 'Americas',
  },
  {
    value: 'gru',
    label: 'São Paulo',
    group: 'Americas',
    disabled: true,
  },
];

const PLANS = [
  {
    value: 'free',
    label: 'Free',
    detail: 'One project, no card',
  },
  {
    value: 'team',
    label: 'Team',
    detail: 'Unlimited projects',
  },
];

// Options that share a group sit under its heading.
export const Grouped = () => {
  const [region, setRegion] = useState<string | null>('fra');

  return (
    <Select
      label="Region"
      options={REGIONS}
      value={region}
      onValueChange={setRegion}
    />
  );
};

// A second line for what the label cannot say.
export const WithDetail = () => {
  const [plan, setPlan] = useState<string | null>(null);

  return (
    <Select
      label="Plan"
      placeholder="Choose a plan"
      options={PLANS}
      value={plan}
      onValueChange={setPlan}
    />
  );
};

// Small suits a toolbar or a table.
export const Sizes = () => {
  const [region, setRegion] = useState<string | null>('lon');

  return (
    <Stack
      direction="row"
      gap="md"
      align="center"
    >
      <Select
        label="Small region"
        size="sm"
        options={REGIONS}
        value={region}
        onValueChange={setRegion}
      />
      <Select
        label="Medium region"
        size="md"
        options={REGIONS}
        value={region}
        onValueChange={setRegion}
      />
    </Stack>
  );
};

// Passing an error is what makes the field invalid.
export const HintAndError = () => {
  const [region, setRegion] = useState<string | null>(null);

  return (
    <Select
      label="Region"
      placeholder="Choose a region"
      options={REGIONS}
      value={region}
      onValueChange={setRegion}
      hint="Where your data is kept."
      error={region === null ? 'Choose a region to go on.' : undefined}
    />
  );
};

// While the options are on their way, the list says so instead of looking empty.
export const Loading = () => {
  const [region, setRegion] = useState<string | null>(null);
  return (
    <Select
      label="Region"
      placeholder="Choose a region"
      options={[]}
      loading="Loading regions"
      value={region}
      onValueChange={setRegion}
    />
  );
};

// It shows its value and cannot be opened.
export const Disabled = () => {
  const [region, setRegion] = useState<string | null>('lon');
  return (
    <Select
      label="Region"
      options={REGIONS}
      value={region}
      onValueChange={setRegion}
      disabled
    />
  );
};

// Where the page around it says what it is for, the label can be for a screen reader alone.
export const LabelHidden = () => {
  const [region, setRegion] = useState<string | null>('lon');

  return (
    <Select
      label="Region of the server"
      hideLabel
      options={REGIONS}
      value={region}
      onValueChange={setRegion}
    />
  );
};
