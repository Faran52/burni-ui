import { Card, Loader } from '@linteljs/design-react';

import { Mark } from '../partials/Mark.tsx';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Composites/Loader',
  component: Loader,
  tags: ['autodocs'],

  args: { label: 'Reading session history' },

  argTypes: {
    label: {
      control: 'text',
      description: 'Required, and the accessible name as well as the stage text.',
    },
    icon: { table: { disable: true } },
  },
} satisfies Meta<typeof Loader>;

export default meta;

export const Playground: Story = {};

export const WithIcon: Story = {
  args: { icon: <Mark name="search" /> },
};

export const InACard: Story = {
  args: {
    label: 'Indexing ~/Projects/ai-manager',
    icon: <Mark name="folder" />,
  },
  render: (args) => {
    return (
      <div className="bound">
        <Card title="Sessions"><Loader {...args} /></Card>
      </div>
    );
  },
};
