import { Eyebrow, Stack } from '@burni-ui/react';

// A small label for what comes under it.
export const Basic = () => {
  return <Eyebrow>Billing</Eyebrow>;
};

// It can be a real heading, so it shows in the page outline.
export const AsHeading = () => {
  return <Eyebrow as="h3">This month</Eyebrow>;
};

// The tone colours it, for a label that carries a state.
export const Tones = () => {
  return (
    <Stack
      direction="row"
      gap="lg"
      wrap
    >
      {TONES
        .map((tone) => {
          return <Eyebrow key={tone} tone={tone}>{tone}</Eyebrow>;
        })}
    </Stack>
  );
};

const TONES = [
  'neutral',
  'info',
  'success',
  'warn',
  'error',
] as const;

// The smaller size sits above a figure.
export const Figure = () => {
  return (
    <Stack gap="xs" align="start">
      <Eyebrow size="figure">Runs today</Eyebrow>
      <strong>128</strong>
    </Stack>
  );
};
