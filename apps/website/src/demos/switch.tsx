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
      onCheckedChange={setOn}
    />
  );
};

// A reason turns it off too, and says why in place of the hint.
export const HintAndDisabled = () => {
  const [on, setOn] = useState(false);

  return (
    <Stack gap="md">
      <Switch
        label="Dim the screen"
        showLabel
        checked={on}
        onCheckedChange={setOn}
        hint="After five minutes."
      />
      <Switch
        label="Use mobile data"
        showLabel
        disabled
        checked={on}
        onCheckedChange={setOn}
      />
      <Switch
        label="Share usage data"
        showLabel
        checked={on}
        onCheckedChange={setOn}
        reason="Your organisation manages this setting."
      />
    </Stack>
  );
};

// An invalid mark on its own, for a message that is said elsewhere.
export const Invalid = () => {
  const [on, setOn] = useState(false);

  return (
    <Switch
      label="Accept the new terms"
      showLabel
      checked={on}
      onCheckedChange={setOn}
      invalid={!on}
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
        onCheckedChange={setSync}
      />
      <Switch
        label="Back up nightly"
        showLabel
        checked={backup}
        onCheckedChange={setBackup}
        error="The backup folder could not be reached."
      />
    </Stack>
  );
};
