import {
  Checkbox,
  type CheckedState,
  Stack,
} from '@burni-ui/react';
import { useState } from 'react';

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
