import { EmptyState } from '@linteljs/ui-react';

import { Mark } from '../partials/Mark.tsx';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/EmptyState',
  component: EmptyState,
  tags: ['autodocs'],

  args: {
    title: 'No sessions yet',
    hint: 'Index a workspace and every turn in it shows up here.',
    tone: 'info',
  },

  argTypes: {
    title: { control: 'text' },
    hint: {
      control: 'text',
      description: 'Why it is empty, or what would fill it. Absent prints nothing.',
    },
    tone: {
      control: 'select',
      options: [
        'neutral',
        'info',
        'success',
        'warn',
        'error',
      ],
      description: 'Colours the medallion. An empty list is info, a failed one is error.',
    },
    icon: {
      table: { disable: true },
      description: 'Absent draws no medallion, because an empty medallion is worse than none.',
    },
    className: { table: { disable: true } },
  },
} satisfies Meta<typeof EmptyState>;

export default meta;

export const Playground: Story = {
  render: (args) => {
    return <EmptyState {...args} icon={<Mark name="folder" size="lg" />} />;
  },
};

export const Unmarked: Story = {};

export const Failed: Story = {
  args: {
    title: 'That workspace could not be read',
    hint: 'The transcript directory exists but nothing in it parsed.',
    tone: 'error',
  },
  render: (args) => {
    return <EmptyState {...args} icon={<Mark name="folder" size="lg" />} />;
  },
};

export const TitleOnly: Story = {
  args: { hint: undefined },
  render: (args) => {
    return <EmptyState {...args} icon={<Mark name="folder" size="lg" />} />;
  },
};
