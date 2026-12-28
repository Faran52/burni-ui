import { Badge } from '@linteljs/design-react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/Badge',
  component: Badge,
  tags: ['autodocs'],

  args: {
    children: '1,284',
    tone: 'neutral',
  },

  argTypes: {
    tone: {
      control: 'select',
      options: [
        'neutral',
        'info',
        'success',
        'warn',
        'error',
      ],
      description: 'Neutral is the usual case: a count is not a state.',
    },
    title: {
      control: 'text',
      description: 'The long form of a value the badge had to shorten.',
    },
    children: { control: 'text' },
    className: { table: { disable: true } },
  },
} satisfies Meta<typeof Badge>;

export default meta;

export const Playground: Story = {};

export const Tones: Story = {
  render: (args) => {
    return (
      <div className="row">
        <Badge {...args} tone="neutral">1,284</Badge>
        <Badge {...args} tone="info">queued</Badge>
        <Badge {...args} tone="success">indexed</Badge>
        <Badge {...args} tone="warn">partial</Badge>
        <Badge {...args} tone="error">failed</Badge>
      </div>
    );
  },
};

export const Truncated: Story = {
  args: {
    children: 'a3f9c1…',
    title: 'a3f9c1e7b204d8f0a1c3',
  },
};
