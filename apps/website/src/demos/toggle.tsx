import { Toggle } from '@burni-ui/react';
import { useState } from 'react';

// For a choice that lasts, like bold text.
export const Basic = () => {
  const [bold, setBold] = useState(true);

  return (
    <Toggle
      label="Bold"
      pressed={bold}
      onPressedChange={setBold}
    >
      B
    </Toggle>
  );
};

export const Disabled = () => {
  const [italic, setItalic] = useState(false);

  return (
    <Toggle
      label="Italic"
      pressed={italic}
      onPressedChange={setItalic}
      disabled
    >
      I
    </Toggle>
  );
};
