import {
  Button,
  EmptyState,
  Stack,
} from '@burni-ui/react';

// Say what is missing, then offer the next step.
export const Basic = () => {
  return (
    <Stack gap="md" align="center">
      <EmptyState title="No projects yet" hint="Projects hold your runs and settings." />
      <Button variant="primary">New project</Button>
    </Stack>
  );
};
