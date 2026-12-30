import { CodeLine, Stack } from '@burni-ui/react';

// One command, with a button that copies it.
export const Basic = () => {
  return <CodeLine text="npm install @burni-ui/react" />;
};

// With a language it is coloured.
export const Highlighted = () => {
  return <CodeLine language="ts" text="const total = items.length;" />;
};

// One line for each command, so each is copied by itself.
export const Several = () => {
  return (
    <Stack gap="sm" align="stretch">
      <CodeLine language="sh" text="pnpm install" />
      <CodeLine language="sh" text="pnpm dev" />
    </Stack>
  );
};
