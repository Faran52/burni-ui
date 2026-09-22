import { CodeBlock } from '@linteljs/ui-react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const SOURCE = `export const toneOf = (state: State): Tone => {
  if (state === 'failed') {
    return 'error';
  }

  return state === 'partial' ? 'warn' : 'success';
};`;

const meta = {
  title: 'Primitives/CodeBlock',
  component: CodeBlock,
  tags: ['autodocs'],

  args: {
    code: SOURCE,
    language: 'typescript',
  },

  argTypes: {
    code: { control: 'text' },
    language: {
      control: 'text',
      description: 'Captions the block and reaches the DOM as data-language. Absent draws no bar.',
    },
    maxHeight: {
      control: 'text',
      description: 'Unbounded by default: a program is read from the top, not scrolled.',
    },
    className: { table: { disable: true } },
  },
} satisfies Meta<typeof CodeBlock>;

export default meta;

export const Playground: Story = {
  render: (args) => {
    return <div className="bound"><CodeBlock {...args} /></div>;
  },
};

export const Uncaptioned: Story = {
  args: { language: undefined },
  render: (args) => {
    return <div className="bound"><CodeBlock {...args} /></div>;
  },
};

export const Bounded: Story = {
  args: {
    code: `${SOURCE}\n\n${SOURCE}`,
    maxHeight: '9rem',
  },
  render: (args) => {
    return <div className="bound"><CodeBlock {...args} /></div>;
  },
};
