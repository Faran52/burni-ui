import {
  ColorPicker,
  Stack,
} from '@burni-ui/react';
import { useState } from 'react';

const SWATCHES = [
  {
    value: '#0969da',
    label: 'Blue',
  },
  {
    value: '#1a7f37',
    label: 'Green',
  },
  {
    value: '#cf222e',
    label: 'Red',
  },
];

// Type a code, or open the panel and pick by eye.
export const Basic = () => {
  const [value, setValue] = useState('#0969da');

  return (
    <ColorPicker
      label="Accent"
      value={value}
      onValueChange={setValue}
    />
  );
};

// Colours to start from, each with a name.
export const Swatches = () => {
  const [value, setValue] = useState('#1a7f37');

  return (
    <ColorPicker
      label="Label colour"
      swatches={SWATCHES}
      value={value}
      onValueChange={setValue}
    />
  );
};

// A see-through colour is written with eight digits.
export const Opacity = () => {
  const [value, setValue] = useState('#0969da80');

  return (
    <ColorPicker
      label="Highlight"
      alpha
      value={value}
      onValueChange={setValue}
    />
  );
};

// The hint explains. An error says what to do, and marks the field invalid.
export const HintAndError = () => {
  const [value, setValue] = useState('#ffffff');
  return (
    <ColorPicker
      label="Text colour"
      value={value}
      onValueChange={setValue}
      hint="It is drawn on a white page."
      error={value === '#ffffff' ? 'White on white cannot be read.' : undefined}
    />
  );
};

// Small, read only and disabled.
export const States = () => {
  const [value, setValue] = useState('#1a7f37');
  return (
    <Stack gap="md" align="stretch">
      <ColorPicker
        label="Small"
        size="sm"
        value={value}
        onValueChange={setValue}
      />
      <ColorPicker
        label="Read only"
        readOnly
        value={value}
        onValueChange={setValue}
      />
      <ColorPicker
        label="Disabled"
        disabled
        value={value}
        onValueChange={setValue}
      />
    </Stack>
  );
};
