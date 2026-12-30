import { DisclosureCard, Stack } from '@burni-ui/react';
import { useState } from 'react';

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

// There is no tone for success, because nothing needs attention then.
export const Tones = () => {
  return (
    <Stack gap="sm" align="stretch">
      {TONES
        .map((tone) => {
          return (
            <DisclosureCard
              key={tone}
              tone={tone}
              summary={tone}
              icon="●"
            >
              What happened, in a line or two.
            </DisclosureCard>
          );
        })}
    </Stack>
  );
};

const TONES = [
  'neutral',
  'warn',
  'error',
] as const;

// You keep whether it is open, and can show it elsewhere.
export const Controlled = () => {
  const [open, setOpen] = useState(true);
  return (
    <DisclosureCard
      summary="Release"
      meta={open ? 'open' : 'closed'}
      open={open}
      onOpenChange={setOpen}
    >
      It went out on Friday.
    </DisclosureCard>
  );
};
