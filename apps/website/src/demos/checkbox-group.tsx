import {
  Checkbox,
  CheckboxGroup,
  type CheckedState,
  Stack,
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

// The box above turns the whole group on or off, and shows a dash when only some are on.
export const Nested = () => {
  const [read, setRead] = useState<CheckedState>(true);
  const [write, setWrite] = useState<CheckedState>(false);
  const all = read === write ? read : 'indeterminate';

  const change = (next: CheckedState) => {
    setRead(next);
    setWrite(next);
  };

  return (
    <Stack gap="sm" align="start">
      <Checkbox
        label="Every permission"
        checked={all}
        onCheckedChange={change}
      />
      <CheckboxGroup label="Permissions" nested>
        <Checkbox
          label="Read"
          checked={read}
          onCheckedChange={setRead}
        />
        <Checkbox
          label="Write"
          checked={write}
          onCheckedChange={setWrite}
        />
      </CheckboxGroup>
    </Stack>
  );
};

// Each box can say a little more under its label.
export const WithDetail = () => {
  const [weekly, setWeekly] = useState<CheckedState>(true);
  const [mentions, setMentions] = useState<CheckedState>(true);
  return (
    <CheckboxGroup label="Emails">
      <Checkbox
        label="Weekly report"
        detail="Every Monday morning."
        checked={weekly}
        onCheckedChange={setWeekly}
      />
      <Checkbox
        label="Mentions"
        detail="When someone writes your name."
        checked={mentions}
        onCheckedChange={setMentions}
      />
    </CheckboxGroup>
  );
};
