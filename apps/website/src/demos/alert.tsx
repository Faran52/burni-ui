import {
  Alert,
  Button,
  Stack,
  Switch,
} from '@burni-ui/react';
import { useState } from 'react';

// The tone says how serious it is: info, success, warn or error.
export const Tones = () => {
  return (
    <Stack gap="sm" align="stretch">
      <Alert tone="info">A new version is out.</Alert>
      <Alert tone="success">Your changes are live.</Alert>
      <Alert tone="warn">Your trial ends on Friday.</Alert>
      <Alert tone="error">The payment did not go through.</Alert>
    </Stack>
  );
};

// A title says what happened, the message says more, and the action does something about it.
export const WithAction = () => {
  return (
    <Alert
      tone="warn"
      title="Your storage is almost full"
      action={<Button size="sm">Manage storage</Button>}
    >
      New files stop syncing when it runs out.
    </Alert>
  );
};

// With onDismiss it can be closed. The page takes it away.
export const Dismissed = () => {
  const [shown, setShown] = useState(true);

  const dismiss = () => {
    setShown(false);
  };

  const restore = () => {
    setShown(true);
  };

  return (
    <Stack gap="md" align="stretch">
      {shown && (
        <Alert
          tone="info"
          title="Version 2 is out"
          onDismiss={dismiss}
        >
          Reload the page to use it.
        </Alert>
      )}
      {!shown && <Button size="sm" onClick={restore}>Show it again</Button>}
    </Stack>
  );
};

// Say what happened first, then what to do about it.
export const WithLink = () => {
  return (
    <Alert tone="warn">
      Your card expires this month.
      {' '}
      <a href="#/components/alert">Update it</a>
      {' '}
      to keep your plan.
    </Alert>
  );
};

// It arrives where the problem is, and leaves when the problem does.
export const UntilFixed = () => {
  const [offline, setOffline] = useState(true);
  return (
    <Stack gap="md" align="stretch">
      <Switch
        label="Offline"
        showLabel
        checked={offline}
        onCheckedChange={setOffline}
      />
      {offline && <Alert tone="error">You are offline. Changes stay on this device.</Alert>}
    </Stack>
  );
};
