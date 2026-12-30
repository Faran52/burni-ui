import { PinInput, Stack } from '@burni-ui/react';
import { useState } from 'react';

// Paste the whole code into any box.
export const Basic = () => {
  const [value, setValue] = useState<readonly string[]>([]);

  return (
    <PinInput
      label="Code from your phone"
      count={6}
      otp
      value={value}
      onValueChange={setValue}
    />
  );
};

// Mask hides each character, as a password field does.
export const Masked = () => {
  const [value, setValue] = useState<readonly string[]>([]);

  return (
    <PinInput
      label="PIN"
      count={4}
      mask
      value={value}
      onValueChange={setValue}
    />
  );
};

// Letters and digits, checked once every box is filled.
export const Complete = () => {
  const [value, setValue] = useState<readonly string[]>([]);
  const [sent, setSent] = useState('');
  return (
    <Stack gap="md" align="start">
      <PinInput
        label="Invite code"
        count={5}
        type="alphanumeric"
        value={value}
        onValueChange={setValue}
        onValueComplete={(code) => {
          setSent(code.join(''));
        }}
        hint={sent === '' ? 'It is on your card.' : `Checked ${sent}.`}
      />
    </Stack>
  );
};

// An error says what to do, and marks every box invalid.
export const Invalid = () => {
  const [value, setValue] = useState<readonly string[]>([
    '4',
    '1',
    '2',
    '8',
  ]);
  return (
    <PinInput
      label="Code from the email"
      count={4}
      value={value}
      onValueChange={setValue}
      error="That code has run out. Ask for a new one."
    />
  );
};

// The boxes cannot be filled.
export const Disabled = () => {
  const [value, setValue] = useState<readonly string[]>([]);
  return (
    <PinInput
      label="Backup code"
      count={4}
      disabled
      value={value}
      onValueChange={setValue}
    />
  );
};
