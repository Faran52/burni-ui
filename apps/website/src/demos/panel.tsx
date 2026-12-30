import {
  Panel,
  Stack,
  Switch,
} from '@burni-ui/react';
import { useState } from 'react';

// Choose the heading level that fits the page.
export const Basic = () => {
  return <Panel title="Activity" titleAs="h3">Nothing has happened today.</Panel>;
};

// Without a title it is only a surface.
export const Untitled = () => {
  return <Panel>Twelve runs, two of them at work.</Panel>;
};

// A few settings that belong together.
export const WithControls = () => {
  const [email, setEmail] = useState(true);
  const [weekly, setWeekly] = useState(false);
  return (
    <Panel title="Notifications" titleAs="h3">
      <Stack gap="md">
        <Switch
          label="Email me when a run fails"
          showLabel
          checked={email}
          onCheckedChange={setEmail}
        />
        <Switch
          label="Send a weekly report"
          showLabel
          checked={weekly}
          onCheckedChange={setWeekly}
        />
      </Stack>
    </Panel>
  );
};
