import {
  Checkbox,
  CheckboxGroup,
  type CheckedState,
} from '@burni-ui/react';
import { useState } from 'react';

// The label asks the question once for the whole group.
export const Basic = () => {
  const [failures, setFailures] = useState<CheckedState>(true);
  const [releases, setReleases] = useState<CheckedState>(false);

  return (
    <CheckboxGroup label="Tell me about">
      <Checkbox
        label="Failures"
        checked={failures}
        onCheckedChange={setFailures}
      />
      <Checkbox
        label="Releases"
        checked={releases}
        onCheckedChange={setReleases}
      />
    </CheckboxGroup>
  );
};
