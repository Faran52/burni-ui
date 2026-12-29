import { ColorPicker } from '@burni-ui/react';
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
