import { Steps } from '@burni-ui/react';

const STEPS = [
  {
    title: 'Account',
    content: 'Who you are.',
  },
  {
    title: 'Plan',
    content: 'What you need.',
  },
  {
    title: 'Confirm',
    content: 'Check it and finish.',
  },
];

export const Basic = () => {
  return <Steps steps={STEPS} />;
};

// Linear keeps a later step closed until the one before it is done.
export const Linear = () => {
  return <Steps steps={STEPS} linear />;
};

export const Vertical = () => {
  return <Steps steps={STEPS} orientation="vertical" />;
};
