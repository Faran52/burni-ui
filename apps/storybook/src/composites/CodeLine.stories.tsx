import { CodeLine } from '@linteljs/ui-react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/CodeLine',
  component: CodeLine,
  tags: ['autodocs'],

  args: { text: 'localhost:4321 is up' },

  argTypes: {
    text: {
      control: 'text',
      description: 'A string, never children: whitespace is the content, and JSX eats it.',
    },
    className: { table: { disable: true } },
  },
} satisfies Meta<typeof CodeLine>;

export default meta;

export const Playground: Story = {
  render: (args) => {
    return <div className="bound"><CodeLine {...args} /></div>;
  },
};

export const Multiline: Story = {
  args: { text: 'Building project\n  1 warning suppressed\nBuild finished in 4.2s' },
  render: (args) => {
    return <div className="bound"><CodeLine {...args} /></div>;
  },
};

export const Wide: Story = {
  args: { text: 'pnpm --filter @linteljs/ui build && node scripts/buildStyles.ts && echo done' },
  render: (args) => {
    return <div className="bound"><CodeLine {...args} /></div>;
  },
};
