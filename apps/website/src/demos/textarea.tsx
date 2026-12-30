import { Stack, Textarea } from '@burni-ui/react';
import { useState } from 'react';

// The corner makes it taller, unless you turn that off.
export const Basic = () => {
  const [value, setValue] = useState('');

  return (
    <Textarea
      label="Notes"
      rows={3}
      value={value}
      onValueChange={setValue}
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
        onValueChange={setValue}
        hint="Markdown works here."
      />
      <Textarea
        label="Notes again"
        value={value}
        onValueChange={setValue}
        error="Write at least one line."
      />
    </Stack>
  );
};

// It cannot be focused or changed.
export const Disabled = () => {
  const [value, setValue] = useState('');

  return (
    <Textarea
      label="Notes"
      value={value}
      onValueChange={setValue}
      disabled
    />
  );
};

// The hint can count, so the limit is no surprise.
export const Limit = () => {
  const [value, setValue] = useState('');
  return (
    <Textarea
      label="Bio"
      rows={3}
      maxLength={LIMIT}
      value={value}
      onValueChange={setValue}
      hint={`${String(LIMIT - value.length)} characters left.`}
    />
  );
};

const LIMIT = 160;

// Read only can still be focused and copied.
export const ReadOnly = () => {
  const [value, setValue] = useState('Passed on the second try, after the cache was cleared.');
  return (
    <Textarea
      label="Summary"
      rows={2}
      resizable={false}
      readOnly
      value={value}
      onValueChange={setValue}
    />
  );
};
