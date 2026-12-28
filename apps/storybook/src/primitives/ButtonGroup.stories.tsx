import { Button, ButtonGroup } from '@linteljs/design-react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/ButtonGroup',
  component: ButtonGroup,
  tags: ['autodocs'],

  args: {
    label: 'Row actions',
    orientation: 'horizontal',
    gap: 'xs',
    children: (
      <>
        <Button variant="subtle">Rerun</Button>
        <Button variant="subtle">Archive</Button>
        <Button variant="ghost" intent="destructive">Delete</Button>
      </>
    ),
  },

  argTypes: {
    label: {
      control: 'text',
      description: 'Required: a group announced without a name is one more thing to step through.',
    },
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
    },
    gap: {
      control: 'inline-radio',
      options: [
        'none',
        'xs',
        'sm',
      ],
      description: 'At `none` the run joins: only the two ends of it keep a corner.',
    },
    children: { table: { disable: true } },
  },

  render: (args) => {
    return (
      <div className="row">
        <ButtonGroup {...args} />
      </div>
    );
  },
} satisfies Meta<typeof ButtonGroup>;

export default meta;

export const Playground: Story = {};

export const Vertical: Story = {
  args: {
    orientation: 'vertical',
    gap: 'sm',
  },
};

export const Joined: Story = {
  args: { gap: 'none' },
};

export const JoinedVertical: Story = {
  args: {
    gap: 'none',
    orientation: 'vertical',
  },
};

export const OnePrimary: Story = {
  args: {
    label: 'Dialog actions',
    gap: 'sm',
    children: (
      <>
        <Button variant="ghost">Cancel</Button>
        <Button variant="primary">Save changes</Button>
      </>
    ),
  },
};
