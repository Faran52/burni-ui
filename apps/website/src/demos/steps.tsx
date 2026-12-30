import {
  Checkbox,
  Stack,
  Steps,
} from '@burni-ui/react';
import { useState } from 'react';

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

// Any step can be opened, in any order.
export const Basic = () => {
  return <Steps steps={STEPS} />;
};

// Linear keeps a later step closed until the one before it is done.
export const Linear = () => {
  return <Steps steps={STEPS} linear />;
};

// In a column, for a narrow space.
export const Vertical = () => {
  return <Steps steps={STEPS} orientation="vertical" />;
};

const CHECKOUT = [
  { title: 'Cart', note: 'Two items' },
  { title: 'Address', note: 'Lahore' },
  { title: 'Payment', note: 'Not yet' },
];

// Controlled, with a note under each title.
export const Controlled = () => {
  const [step, setStep] = useState(1);
  return (
    <Steps
      steps={CHECKOUT}
      step={step}
      onStepChange={setStep}
      previousLabel="Previous"
      nextLabel="Continue"
    />
  );
};

const SIGN_UP = [
  { title: 'Terms', content: 'Read them, then agree above.' },
  { title: 'Finish', content: 'You are all set.' },
];

// A step can hold the reader until what it asks for is there.
export const Validated = () => {
  const [agreed, setAgreed] = useState(false);
  return (
    <Stack gap="lg" align="stretch">
      <Checkbox
        label="I agree to the terms"
        checked={agreed}
        onCheckedChange={(checked) => {
          setAgreed(checked === true);
        }}
      />
      <Steps
        steps={SIGN_UP}
        linear
        isStepValid={() => {
          return agreed;
        }}
      />
    </Stack>
  );
};
