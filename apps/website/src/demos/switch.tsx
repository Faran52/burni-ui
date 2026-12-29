import { Stack, Switch } from '@burni-ui/react';
import { useState } from 'react';

// It takes effect at once, so it needs no Save button.
export const Basic = () => {
  const [on, setOn] = useState(true);

  return (
    <Switch
      label="Index new sessions"
      showLabel
      checked={on}
      onChange={setOn}
    />
  );
};

// Say why it cannot be changed, in words.
export const Disabled = () => {
  const [on, setOn] = useState(false);

  return (
    <Switch
      label="Share usage data"
      showLabel
      checked={on}
      onChange={setOn}
      reason="Your organisation manages this setting."
    />
  );
};

// Busy holds the switch while the change is being written.
export const BusyAndError = () => {
  const [sync, setSync] = useState(true);
  const [backup, setBackup] = useState(false);

  return (
    <Stack gap="md">
      <Switch
        label="Sync settings"
        showLabel
        busy
        checked={sync}
        onChange={setSync}
      />
      <Switch
        label="Back up nightly"
        showLabel
        checked={backup}
        onChange={setBackup}
        error="The backup folder could not be reached."
      />
    </Stack>
  );
};
