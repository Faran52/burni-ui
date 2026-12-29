import { PinInput } from '@burni-ui/react';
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
