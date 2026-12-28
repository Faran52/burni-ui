import { IconButton } from '@linteljs/design-react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import { unsetOrBoolean } from '../constants.ts';
import { Mark } from '../partials/Mark.tsx';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/IconButton',
  component: IconButton,
  tags: ['autodocs'],

  args: {
    label: 'Search sessions',
    variant: 'ghost',
    size: 'md',
    intent: 'default',
    busy: false,
    children: <Mark name="search" />,
    onClick: fn(),
  },

  argTypes: {
    label: {
      control: 'text',
      description: 'The accessible name and the hover name: the mark says nothing to a keyboard.',
    },
    variant: {
      control: 'inline-radio',
      options: [
        'primary',
        'subtle',
        'ghost',
        'destructive',
      ],
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
    },
    intent: {
      control: 'inline-radio',
      options: ['default', 'destructive'],
      description: 'Colours a ghost without promoting it to the filled destructive variant.',
    },
    pressed: {
      ...unsetOrBoolean('not a toggle'),
      description: 'A toggle. Omitted, the control is an action and announces no state.',
    },
    busy: { control: 'boolean' },
    children: { table: { disable: true } },
    onClick: { table: { disable: true } },
    className: { table: { disable: true } },
  },
} satisfies Meta<typeof IconButton>;

export default meta;

export const Playground: Story = {};

export const Variants: Story = {
  render: (args) => {
    return (
      <div className="row">
        <IconButton {...args} variant="ghost" />
        <IconButton {...args} variant="subtle" />
        <IconButton {...args} variant="primary" />
        <IconButton {...args} variant="destructive" />
      </div>
    );
  },
};

export const Sizes: Story = {
  render: (args) => {
    return (
      <div className="row">
        <IconButton {...args} size="sm" />
        <IconButton {...args} size="md" />
      </div>
    );
  },
};

export const Toggle: Story = {
  args: { pressed: false },
  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <IconButton
        {...args}
        label="Navigator"
        onClick={() => {
          updateArgs({ pressed: args.pressed !== true });
        }}
      />
    );
  },
};

export const Destructive: Story = {
  args: {
    label: 'Delete session',
    intent: 'destructive',
  },
};
