import { Stack, Toggle } from '@burni-ui/react';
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

// It shows its state and cannot be pressed.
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

// The hint explains. An error says what to do, and marks the toggle invalid.
export const HintAndError = () => {
  const [pinned, setPinned] = useState(false);
  const [agreed, setAgreed] = useState(false);
  return (
    <Stack gap="md" align="start">
      <Toggle
        label="Pin to the top"
        pressed={pinned}
        onPressedChange={setPinned}
        hint="Only you see it there."
      />
      <Toggle
        label="I have read it"
        pressed={agreed}
        onPressedChange={setAgreed}
        error={agreed ? undefined : 'Press this once you have read the notes.'}
      />
    </Stack>
  );
};
