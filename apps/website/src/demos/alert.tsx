import { Alert, Stack } from '@burni-ui/react';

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
