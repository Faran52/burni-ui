import { Stack, Textarea } from '@burni-ui/react';
import { useState } from 'react';

export const Basic = () => {
  const [value, setValue] = useState('');

  return (
    <Textarea
      label="Notes"
      rows={3}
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
      <Textarea
        label="Notes"
        value={value}
        onInput={setValue}
        hint="Markdown works here."
      />
      <Textarea
        label="Notes again"
        value={value}
        onInput={setValue}
        error="Write at least one line."
      />
    </Stack>
  );
};

export const Disabled = () => {
  const [value, setValue] = useState('');

  return (
    <Textarea
      label="Notes"
      value={value}
      onInput={setValue}
      disabled
    />
  );
};
