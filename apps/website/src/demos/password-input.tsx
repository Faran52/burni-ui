import { PasswordInput, Stack } from '@burni-ui/react';
import { useState } from 'react';

// The button at the end shows what was typed.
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

// It cannot be focused or changed.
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

// For a sign-up, a password manager offers to make one up. The second field checks the first.
export const NewPassword = () => {
  const [first, setFirst] = useState('');
  const [second, setSecond] = useState('');
  return (
    <Stack gap="md" align="stretch">
      <PasswordInput
        label="New password"
        autoComplete="new-password"
        value={first}
        onInput={setFirst}
      />
      <PasswordInput
        label="The same again"
        autoComplete="new-password"
        value={second}
        onInput={setSecond}
        error={second === '' || second === first ? undefined : 'The two do not match.'}
      />
    </Stack>
  );
};
