import { Input, Stack } from '@burni-ui/react';
import { useState } from 'react';

// The label is always there. The placeholder is only an example.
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

// It cannot be focused or changed.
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

// Small suits a toolbar or a dense form.
export const Sizes = () => {
  const [value, setValue] = useState('');
  return (
    <Stack gap="md" align="stretch">
      <Input
        label="Small"
        size="sm"
        value={value}
        onInput={setValue}
      />
      <Input
        label="Medium"
        size="md"
        value={value}
        onInput={setValue}
      />
    </Stack>
  );
};

// A mark in front, and a button that empties it once there is something to empty.
export const Search = () => {
  const [query, setQuery] = useState('failed');

  const clear = () => {
    setQuery('');
  };

  return (
    <Input
      label="Search runs"
      hideLabel
      placeholder="Search runs"
      mark="⌕"
      value={query}
      onInput={setQuery}
      onClear={clear}
    />
  );
};

// Read only can still be focused and copied.
export const ReadOnly = () => {
  const [value, setValue] = useState('run_4128');
  return (
    <Input
      label="Run id"
      readOnly
      literal
      value={value}
      onInput={setValue}
    />
  );
};
