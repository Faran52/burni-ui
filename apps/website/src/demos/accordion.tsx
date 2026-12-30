import { Accordion } from '@burni-ui/react';
import { useState } from 'react';

const ITEMS = [
  {
    value: 'what',
    summary: 'What is it?',
    content: 'A set of React components.',
  },
  {
    value: 'why',
    summary: 'Why use it?',
    content: 'The keyboard, focus and motion are done for you.',
  },
  {
    value: 'later',
    summary: 'Coming later',
    content: '',
    disabled: true,
  },
];

const QUESTIONS = [
  {
    value: 'what',
    summary: 'Does it need a provider?',
    content: 'Only toasts do.',
  },
  {
    value: 'why',
    summary: 'Can I change the accent?',
    content: 'Set --primary on any element.',
  },
];

const ONE = ['what'];
const BOTH = ['what', 'why'];

// One section opens at a time, and a disabled one stays shut.
export const Basic = () => {
  return (
    <Accordion
      items={ITEMS}
      defaultValue={ONE}
      collapsible
    />
  );
};

// Several sections can stay open together.
export const Multiple = () => {
  return (
    <Accordion
      items={QUESTIONS}
      multiple
      defaultValue={BOTH}
    />
  );
};

const FAQ = [{
  value: 'billing',
  summary: 'Billing',
  meta: '2 invoices',
  content: 'Both were paid on time.',
}, {
  value: 'team',
  summary: 'Team',
  meta: '5 people',
  content: 'Two of them are owners.',
}];

// Controlled, with a figure at the end of each row, and one section always open.
export const Controlled = () => {
  const [open, setOpen] = useState<readonly string[]>(['billing']);
  return (
    <Accordion
      items={FAQ}
      value={open}
      onValueChange={setOpen}
      collapsible={false}
    />
  );
};
