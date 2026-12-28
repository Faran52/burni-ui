import { Breadcrumb } from '@linteljs/design-react';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/Breadcrumb',
  component: Breadcrumb,
  tags: ['autodocs'],

  args: {
    label: 'Breadcrumb',
    items: [
      {
        label: 'Workspaces',
        href: '#workspaces',
      },
      {
        label: 'ai-manager',
        href: '#ai-manager',
      },
      { label: 'Sessions' },
    ],
  },

  argTypes: {
    items: {
      description: 'In order, root first. The last one is where you are, so it is never a link.',
      table: { disable: true },
    },
    label: {
      control: 'text',
      description: 'Names the landmark, which is how a reader jumps to it.',
    },
    separator: {
      description: 'Drawn aria-hidden, because a separator is punctuation rather than a step.',
      table: { disable: true },
    },
  },

  render: (args) => {
    return (
      <div className="bound">
        <Breadcrumb {...args} />
      </div>
    );
  },
} satisfies Meta<typeof Breadcrumb>;

export default meta;

export const Playground: Story = {};

export const TwoLevels: Story = {
  args: {
    items: [
      {
        label: 'Workspaces',
        href: '#workspaces',
      },
      { label: 'ai-manager' },
    ],
  },
};

export const TextSeparator: Story = {
  args: { separator: '/' },
};

export const WithHandlers: Story = {
  args: {
    items: [
      {
        label: 'Workspaces',
        onClick: fn(),
      },
      {
        label: 'ai-manager',
        onClick: fn(),
      },
      { label: 'Sessions' },
    ],
  },
};

export const LongTrail: Story = {
  args: {
    items: [
      {
        label: 'Workspaces',
        href: '#workspaces',
      },
      {
        label: 'ai-manager',
        href: '#ai-manager',
      },
      {
        label: 'A session with a very long title indeed',
        href: '#session',
      },
      { label: 'Turn 1,284' },
    ],
  },
};
