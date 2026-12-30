import {
  Alert,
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
        onChange={setOffline}
      />
      {offline && <Alert tone="error">You are offline. Changes stay on this device.</Alert>}
    </Stack>
  );
};
