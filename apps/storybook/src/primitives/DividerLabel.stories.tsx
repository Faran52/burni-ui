import { DividerLabel, Stack } from '@linteljs/design-react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/DividerLabel',
  component: DividerLabel,
  tags: ['autodocs'],

  args: { label: 'Today' },

  argTypes: {
    label: {
      control: 'text',
      description: 'The accessible name as well as the visible one: a separator exposes no children.',
    },
    className: { table: { disable: true } },
  },
} satisfies Meta<typeof DividerLabel>;

export default meta;

export const Playground: Story = {
  render: (args) => {
    return <div className="bound"><DividerLabel {...args} /></div>;
  },
};

export const BetweenRuns: Story = {
  render: (args) => {
    return (
      <Stack gap="sm" className="bound">
        <DividerLabel {...args} label="Today" />
        <span>Refactor the settings panel</span>
        <span>Port the design system</span>
        <DividerLabel {...args} label="Yesterday" />
        <span>Window the session table</span>
      </Stack>
    );
  },
};

export const Clamped: Story = {
  args: { label: 'Everything indexed before the migration to the new transcript format' },
  render: (args) => {
    return <div className="bound"><DividerLabel {...args} /></div>;
  },
};
