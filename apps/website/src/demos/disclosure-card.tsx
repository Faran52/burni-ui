import { DisclosureCard, Stack } from '@burni-ui/react';

// The tone says how much it matters.
export const Basic = () => {
  return (
    <Stack gap="sm" align="stretch">
      <DisclosureCard summary="Build" meta="2 min">Everything passed.</DisclosureCard>
      <DisclosureCard
        summary="Tests"
        meta="1 failed"
        tone="error"
        defaultOpen
      >
        The login test timed out.
      </DisclosureCard>
    </Stack>
  );
};
