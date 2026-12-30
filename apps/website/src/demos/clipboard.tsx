import { Clipboard, Stack } from '@burni-ui/react';

// It says that it copied, to the eye and to a screen reader.
export const Basic = () => {
  return <Clipboard value="burni-ui" />;
};

// Name what is copied when several sit on one page.
export const Labels = () => {
  return (
    <Clipboard
      value="run_4128"
      copyLabel="Copy run id"
      copiedLabel="Run id copied"
    />
  );
};

// Beside the value it copies, it needs no more than its icon.
export const BesideValue = () => {
  return (
    <Stack
      direction="row"
      gap="xs"
      align="center"
    >
      <code>run_4128</code>
      <Clipboard value="run_4128" copyLabel="Copy the id beside it" />
    </Stack>
  );
};

// It takes the variants and sizes of Button.
export const Variants = () => {
  return (
    <Stack
      direction="row"
      gap="sm"
      align="center"
    >
      <Clipboard value="ghost" copyLabel="Copy, ghost" />
      <Clipboard
        value="subtle"
        copyLabel="Copy, subtle"
        variant="subtle"
      />
      <Clipboard
        value="medium"
        copyLabel="Copy, medium"
        variant="subtle"
        size="md"
      />
    </Stack>
  );
};
