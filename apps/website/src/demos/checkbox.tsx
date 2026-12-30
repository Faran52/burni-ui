import {
  Checkbox,
  type CheckedState,
  Stack,
} from '@burni-ui/react';
import { useState } from 'react';

// The whole label can be pressed, not only the box.
export const Basic = () => {
  const [checked, setChecked] = useState<CheckedState>(true);

  return (
    <Checkbox
      label="Email me when it is done"
      checked={checked}
      onCheckedChange={setChecked}
    />
  );
};

// Indeterminate means that some of the group is on.
export const States = () => {
  const [checked, setChecked] = useState<CheckedState>('indeterminate');

  return (
    <Stack gap="sm" align="start">
      <Checkbox
        label="Some are on"
        checked={checked}
        onCheckedChange={setChecked}
      />
      <Checkbox
        label="With a detail"
        detail="It says a little more."
        checked={checked}
        onCheckedChange={setChecked}
      />
      <Checkbox
        label="Disabled"
        disabled
        checked={checked}
        onCheckedChange={setChecked}
      />
    </Stack>
  );
};

// An error says what to do, and marks the box invalid.
export const Invalid = () => {
  const [agreed, setAgreed] = useState<CheckedState>(false);
  return (
    <Checkbox
      label="I agree to the terms"
      checked={agreed}
      onCheckedChange={setAgreed}
      error={agreed === true ? undefined : 'Agree to the terms to go on.'}
    />
  );
};

// Small suits a dense list.
export const Sizes = () => {
  const [checked, setChecked] = useState<CheckedState>(true);
  return (
    <Stack gap="sm" align="start">
      <Checkbox
        label="Small"
        size="sm"
        checked={checked}
        onCheckedChange={setChecked}
      />
      <Checkbox
        label="Medium"
        size="md"
        checked={checked}
        onCheckedChange={setChecked}
      />
    </Stack>
  );
};
