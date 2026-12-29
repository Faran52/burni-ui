import { Input, Stack } from '@burni-ui/react';
import { useState } from 'react';

export const Basic = () => {
  const [value, setValue] = useState('');

  return (
    <Input
      label="Project name"
      placeholder="My project"
      value={value}
      onInput={setValue}
    />
  );
};

// The hint explains. An error says what to do, and marks the field invalid.
export const HintAndError = () => {
  const [value, setValue] = useState('');

  return (
    <Stack gap="md" align="stretch">
      <Input
        label="Project name"
        value={value}
        onInput={setValue}
        hint="Shown to everyone you invite."
      />
      <Input
        label="Project name again"
        value={value}
        onInput={setValue}
        error="Give the project a name."
      />
    </Stack>
  );
};

export const Disabled = () => {
  const [value, setValue] = useState('');

  return (
    <Input
      label="Project name"
      value={value}
      onInput={setValue}
      disabled
    />
  );
};
