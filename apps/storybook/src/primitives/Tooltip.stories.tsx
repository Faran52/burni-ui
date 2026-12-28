import { Tooltip } from '@linteljs/design-react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  // Centred, so every placement has room on its side instead of shifting back on screen.
  parameters: { layout: 'centered' },

  args: {
    content: 'Deletes the transcript and its index.',
    placement: 'top',
    openDelay: 400,
    closeDelay: 150,
    interactive: false,
    disabled: false,
    onOpenChange: fn(),
    trigger: 'Delete run',
    variant: 'subtle',
    size: 'md',
    closeOnClick: true,
    closeOnEscape: true,
    closeOnPointerDown: true,
    closeOnScroll: true,
  },

  argTypes: {
    content: {
      control: 'text',
      description: 'What the tooltip says. It describes the trigger, so it never repeats its name.',
    },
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
      description: 'Milliseconds of hover before it shows.',
    },
    closeDelay: { control: { type: 'number' } },
    interactive: {
      control: 'boolean',
      description: 'Keeps it open while the pointer is over the content, for a tooltip holding a link.',
    },
    disabled: { control: 'boolean' },
    open: {
      control: false,
      description: 'Controlled. Leave it off and the machine owns the state.',
    },
    defaultOpen: { table: { disable: true } },
    closeOnClick: { control: 'boolean' },
    closeOnEscape: { control: 'boolean' },
    closeOnPointerDown: { control: 'boolean' },
    closeOnScroll: { control: 'boolean' },
    onOpenChange: { table: { disable: true } },
    trigger: {
      control: 'text',
      description: 'The trigger\'s content, not the button. Tooltip draws the control, the way Menu does.',
    },
    variant: {
      control: 'select',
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
    label: {
      control: 'text',
      description: 'Required when the trigger has no text of its own.',
    },
  },

  render: (args) => {
    return (
      <div className="row">
        <Tooltip {...args} />
      </div>
    );
  },
} satisfies Meta<typeof Tooltip>;

export default meta;

export const Playground: Story = {};

export const Open: Story = {
  args: { open: true },
  argTypes: { open: { control: 'boolean' } },
  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="row">
        <Tooltip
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
    content: 'No delay at all, for a toolbar where the pointer is already travelling.',
  },
};

export const Sides: Story = {
  render: (args) => {
    const sides = [
      'top',
      'right',
      'bottom',
      'left',
    ] as const;

    return (
      <div className="row">
        {sides
          .map((placement) => {
            return (
              <Tooltip
                key={placement}
                {...args}
                placement={placement}
                content={`Placed ${placement}`}
              />
            );
          })}
      </div>
    );
  },
};

export const Interactive: Story = {
  args: {
    interactive: true,
    content: 'The pointer can travel into this one without it closing.',
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const OnAnIcon: Story = {
  args: {
    content: 'Close the panel',
    trigger: '\u2715',
    variant: 'ghost',
    label: 'Close',
  },
};
