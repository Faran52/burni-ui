import { Accordion } from '@burni-ui/react';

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
