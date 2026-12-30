import { SignaturePad } from '@burni-ui/react';
import { useState } from 'react';

const SIGNED = [
  'M60 90C80 30 110 30 100 70C90 110 130 100 150 70L280 80'
  + 'L280 83L152 74C130 106 84 114 96 70C104 36 82 38 63 91Z',
];

// Clear it to start over.
export const Basic = () => {
  const [strokes, setStrokes] = useState<readonly string[]>([]);

  return (
    <SignaturePad
      label="Signature"
      value={strokes}
      onValueChange={setStrokes}
      hint="Sign with a finger, a pen or the pointer."
    />
  );
};

// An error says that it still has to be signed.
export const Invalid = () => {
  const [strokes, setStrokes] = useState<readonly string[]>([]);

  return (
    <SignaturePad
      label="Signature"
      value={strokes}
      onValueChange={setStrokes}
      error={strokes.length === 0 ? 'Sign to go on.' : undefined}
    />
  );
};

// Read-only shows a signature and still posts it.
export const ReadOnly = () => {
  const [strokes, setStrokes] = useState<readonly string[]>(SIGNED);

  return (
    <SignaturePad
      label="Signed by the tenant"
      readOnly
      value={strokes}
      onValueChange={setStrokes}
    />
  );
};

// It shows what was signed, faded.
export const Disabled = () => {
  const [strokes, setStrokes] = useState<readonly string[]>(SIGNED);

  return (
    <SignaturePad
      label="Signature"
      disabled
      value={strokes}
      onValueChange={setStrokes}
    />
  );
};
