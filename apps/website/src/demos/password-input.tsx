import { PasswordInput, Stack } from '@burni-ui/react';
import { useState } from 'react';

export const Basic = () => {
  const [value, setValue] = useState('');

  return (
    <PasswordInput
      label="Password"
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
      <PasswordInput
        label="Password"
        value={value}
        onInput={setValue}
        hint="At least 12 characters."
      />
      <PasswordInput
        label="Password again"
        value={value}
        onInput={setValue}
        error="Use at least 12 characters."
      />
    </Stack>
  );
};

export const Disabled = () => {
  const [value, setValue] = useState('');

  return (
    <PasswordInput
      label="Password"
      value={value}
      onInput={setValue}
      disabled
    />
  );
};
