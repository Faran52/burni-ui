import { Button } from '@burni-ui/react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/Button',
  component: Button,
  tags: ['autodocs'],

  args: {
    children: 'Archive session',
    variant: 'subtle',
    size: 'md',
    intent: 'default',
    busy: false,
    type: 'button',
  },

  argTypes: {
    children: { control: 'text' },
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
    busy: {
      control: 'boolean',
      description: 'Momentary, awaiting a response. There is no general disabled prop.',
    },
    type: {
      control: 'inline-radio',
      options: [
        'button',
        'submit',
        'reset',
      ],
    },
    onClick: { action: 'click' },
    href: { control: false },
    target: { control: false },
    rel: { control: false },
    control: { table: { disable: true } },
    style: { table: { disable: true } },
  },
} satisfies Meta<typeof Button>;

export default meta;

export const Playground: Story = {};

export const Variants: Story = {
  render: (args) => {
    return (
      <div className="row">
        <Button {...args} variant="primary">Primary</Button>
        <Button {...args} variant="subtle">Subtle</Button>
        <Button {...args} variant="ghost">Ghost</Button>
        <Button {...args} variant="destructive">Delete</Button>
      </div>
    );
  },
};

export const Sizes: Story = {
  render: (args) => {
    return (
      <div className="row">
        <Button {...args} size="sm">Small</Button>
        <Button {...args} size="md">Medium</Button>
        <Button
          {...args}
          size="sm"
          variant="primary"
        >
          Small primary
        </Button>
        <Button
          {...args}
          size="md"
          variant="primary"
        >
          Medium primary
        </Button>
      </div>
    );
  },
};

export const DestructiveIntent: Story = {
  render: (args) => {
    return (
      <div className="row">
        <Button
          {...args}
          variant="ghost"
          intent="destructive"
        >
          Discard
        </Button>
        <Button {...args} variant="destructive">Delete for everyone</Button>
      </div>
    );
  },
};

export const Busy: Story = {
  args: { busy: true },
  render: (args) => {
    return (
      <div className="row">
        <Button {...args} variant="primary">Saving</Button>
        <Button {...args} size="sm">Saving</Button>
      </div>
    );
  },
};

export const AsLink: Story = {
  render: () => {
    return (
      <div className="row">
        <Button href="#primary" variant="primary">Primary</Button>
        <Button href="#subtle">Subtle</Button>
        <Button href="#ghost" variant="ghost">Ghost</Button>
        <Button href="#small" size="sm">Small</Button>
      </div>
    );
  },
};
