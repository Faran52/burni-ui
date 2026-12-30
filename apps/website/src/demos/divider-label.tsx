import {
  Button,
  DividerLabel,
  Input,
  Stack,
} from '@burni-ui/react';
import { useState } from 'react';

// One or two words in the middle of a rule.
export const Basic = () => {
  return <DividerLabel label="or" />;
};

// Between two ways to do the same thing.
export const SignIn = () => {
  const [email, setEmail] = useState('');
  return (
    <Stack gap="md" align="stretch">
      <Input
        label="Email"
        value={email}
        onValueChange={setEmail}
      />
      <Button variant="primary">Send me a link</Button>
      <DividerLabel label="or" />
      <Button>Use a passkey</Button>
    </Stack>
  );
};

// In a list, it says where one day ends and another starts.
export const InList = () => {
  return (
    <Stack gap="sm" align="stretch">
      <span>Run 4128 passed</span>
      <DividerLabel label="Yesterday" />
      <span>Run 4127 failed</span>
    </Stack>
  );
};
