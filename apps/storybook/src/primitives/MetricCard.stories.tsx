import { MetricCard } from '@linteljs/design-react';

import { Mark } from '../partials/Mark.tsx';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/MetricCard',
  component: MetricCard,
  tags: ['autodocs'],

  args: {
    label: 'Sessions',
    value: '1,284',
    hint: 'across 12 workspaces',
  },

  argTypes: {
    label: { control: 'text' },
    value: {
      control: 'text',
      description: 'Formatted by the caller: this kit has no opinion about separators.',
    },
    hint: { control: 'text' },
    icon: { table: { disable: true } },
    className: { table: { disable: true } },
  },
} satisfies Meta<typeof MetricCard>;

export default meta;

export const Playground: Story = {
  render: (args) => {
    return <div className="bound"><MetricCard {...args} /></div>;
  },
};

export const Marked: Story = {
  render: (args) => {
    return (
      <div className="bound">
        <MetricCard {...args} icon={<Mark name="folder" />} />
      </div>
    );
  },
};

export const FigureOnly: Story = {
  args: { hint: undefined },
  render: (args) => {
    return <div className="bound"><MetricCard {...args} /></div>;
  },
};

export const ARow: Story = {
  render: (args) => {
    return (
      <div className="pane">
        <MetricCard
          {...args}
          label="Sessions"
          value="1,284"
        />
        <MetricCard
          {...args}
          label="Turns"
          value="48,902"
          hint="6,112 this week"
        />
        <MetricCard
          {...args}
          label="Spend"
          value="$412.90"
          hint="up 8% on last month"
        />
      </div>
    );
  },
};
