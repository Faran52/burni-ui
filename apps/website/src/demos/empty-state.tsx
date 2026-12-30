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

// When the list is there but the search found nothing in it.
export const NoMatches = () => {
  return (
    <EmptyState
      title="Nothing matches “nightyl”"
      hint="Check the spelling, or search for less."
      icon="⌕"
    />
  );
};

// An error tone, and a way to try again.
export const Failed = () => {
  return (
    <Stack gap="md" align="center">
      <EmptyState
        tone="error"
        title="The runs could not be loaded"
        hint="The server did not answer."
      />
      <Button>Try again</Button>
    </Stack>
  );
};
