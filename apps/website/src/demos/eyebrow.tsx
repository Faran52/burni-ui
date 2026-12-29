import { Eyebrow } from '@burni-ui/react';

export const Basic = () => {
  return <Eyebrow>Billing</Eyebrow>;
};

// It can be a real heading, so it shows in the page outline.
export const AsHeading = () => {
  return <Eyebrow as="h3">This month</Eyebrow>;
};
