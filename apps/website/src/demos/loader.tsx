import {
  Card,
  Loader,
  Stack,
  Switch,
} from '@burni-ui/react';
import { useState } from 'react';

// The label is shown, and it is what a screen reader hears.
export const Basic = () => {
  return <Loader label="Loading your projects" />;
};

// A mark inside the ring says what is loading.
export const WithIcon = () => {
  return <Loader label="Reading the repository" icon="⌘" />;
};

// It holds the place of a whole region until the content is there.
export const InCard = () => {
  const [loading, setLoading] = useState(true);
  return (
    <Stack gap="md" align="stretch">
      <Switch
        label="Loading"
        showLabel
        checked={loading}
        onCheckedChange={setLoading}
      />
      <Card title="Runs">{loading ? <Loader label="Loading runs" /> : 'Twelve runs, two of them at work.'}</Card>
    </Stack>
  );
};
