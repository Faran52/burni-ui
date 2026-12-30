import {
  Avatar,
  Card,
  HoverCard,
  Stack,
} from '@burni-ui/react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const summary = (
  <Stack gap="xs">
    <strong>Session 4128</strong>
    <span>1,284 turns, $412.90, indexed an hour ago.</span>
  </Stack>
);

const meta = {
  title: 'Primitives/HoverCard',
  component: HoverCard,
  tags: ['autodocs'],
  // Centred, so every placement has room on its side instead of shifting back on screen.
  parameters: { layout: 'centered' },

  args: {
    trigger: <a href="#session">Session 4128</a>,
    children: summary,
    placement: 'bottom',
    openDelay: 600,
    closeDelay: 300,
    disabled: false,
    onOpenChange: fn(),
  },

  argTypes: {
    trigger: {
      description: 'What the card hangs on. It takes a tab stop of its own when nothing in it is one.',
      table: { disable: true },
    },
    children: { table: { disable: true } },
    placement: {
      control: 'select',
      options: [
        'top',
        'bottom',
        'left',
        'right',
        'top-start',
        'top-end',
        'bottom-start',
        'bottom-end',
      ],
      description: 'Preferred side. The popper flips it when there is no room.',
    },
    openDelay: {
      control: { type: 'number' },
      description: 'Milliseconds the pointer has to rest before the card arrives.',
    },
    closeDelay: {
      control: { type: 'number' },
      description: 'Long enough for the pointer to travel from the trigger into the card.',
    },
    disabled: { control: 'boolean' },
    open: {
      control: false,
      description: 'Controlled. Leave it off and the machine owns the state.',
    },
    defaultOpen: { table: { disable: true } },
    onOpenChange: { table: { disable: true } },
  },

  render: (args) => {
    return (
      <div className="row">
        <HoverCard {...args} />
      </div>
    );
  },
} satisfies Meta<typeof HoverCard>;

export default meta;

export const Playground: Story = {};

export const Open: Story = {
  args: { open: true },
  argTypes: { open: { control: 'boolean' } },
  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="row">
        <HoverCard
          {...args}
          onOpenChange={(open) => {
            updateArgs({ open });
          }}
        />
      </div>
    );
  },
};

export const Immediate: Story = {
  args: {
    openDelay: 0,
    closeDelay: 0,
  },
};

export const OnAnAvatar: Story = {
  args: {
    trigger: (
      <a href="#faran">
        <Avatar name="Faran Ali" size="sm" />
      </a>
    ),
    children: (
      <Stack gap="xs">
        <strong>Faran Ali</strong>
        <span>Last seen in ai-manager, twenty minutes ago.</span>
      </Stack>
    ),
  },
};

export const OnPlainText: Story = {
  args: { trigger: <strong>Session 4128</strong> },
};

export const Disabled: Story = {
  args: { disabled: true },
};

// The hover card has to leave the Card: a backdrop-filter traps everything inside it.
export const OnACard: Story = {
  render: (args) => {
    return (
      <div className="bound">
        <Card title="Recent runs">
          <Stack gap="sm">
            <HoverCard {...args} />
            <span>Two more this week.</span>
          </Stack>
        </Card>
      </div>
    );
  },
};
