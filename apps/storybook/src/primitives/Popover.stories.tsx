import {
  Card,
  Popover,
  Stack,
} from '@linteljs/design-react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/Popover',
  component: Popover,
  tags: ['autodocs'],
  // Centred, so every placement has room on its side instead of shifting back on screen.
  parameters: { layout: 'centered' },

  args: {
    trigger: 'Filters',
    title: 'Filter runs',
    hideTitle: false,
    note: 'Applies to the list behind this panel.',
    children: 'Only sessions indexed in the last seven days.',
    placement: 'bottom',
    modal: false,
    variant: 'subtle',
    size: 'md',
    onOpenChange: fn(),
    autoFocus: true,
    restoreFocus: true,
    closeOnInteractOutside: true,
    closeOnEscape: true,
  },

  argTypes: {
    trigger: {
      control: 'text',
      description: 'The trigger\'s content, not the button. Popover draws the control.',
    },
    title: {
      control: 'text',
      description: 'Required. A popover is a dialog, and a dialog is named or it is nameless.',
    },
    hideTitle: {
      control: 'boolean',
      description: 'Renders the title sr-only, for a panel drawing its own heading.',
    },
    note: {
      control: 'text',
      description: 'Describes the panel. Reaches a reader as aria-describedby.',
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
    modal: {
      control: 'boolean',
      description: 'Blocks the page behind it, traps focus, and hides the rest from a reader.',
    },
    open: {
      control: false,
      description: 'Controlled. Leave it off and the machine owns the state.',
    },
    defaultOpen: { table: { disable: true } },
    autoFocus: { control: 'boolean' },
    restoreFocus: { control: 'boolean' },
    closeOnInteractOutside: { control: 'boolean' },
    closeOnEscape: { control: 'boolean' },
    closeLabel: { control: 'text' },
    label: {
      control: 'text',
      description: 'Required when the trigger has no text of its own.',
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
    initialFocusEl: { table: { disable: true } },
    finalFocusEl: { table: { disable: true } },
    onOpenChange: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="row">
        <Popover
          {...args}
          onOpenChange={(open) => {
            updateArgs({ open });
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof Popover>;

export default meta;

export const Playground: Story = {};

export const Open: Story = {
  args: { open: true },
  argTypes: { open: { control: 'boolean' } },
};

export const Modal: Story = {
  args: {
    modal: true,
    note: 'Nothing behind this one can be reached until it closes.',
  },
};

export const WithoutANote: Story = {
  args: { note: undefined },
};

export const HiddenTitle: Story = {
  args: {
    hideTitle: true,
    note: undefined,
    children: 'The title prop stays the accessible name, drawn or not.',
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
              <Popover
                key={placement}
                {...args}
                placement={placement}
                trigger={`Placed ${placement}`}
              />
            );
          })}
      </div>
    );
  },
};

// The panel has to leave the card: a backdrop-filter makes a stacking context nothing escapes.
export const OnACard: Story = {
  render: (args) => {
    return (
      <div className="bound">
        <Card title="Session 4128">
          <Stack gap="sm">
            <p>1,284 turns, indexed an hour ago.</p>
            <Popover {...args} />
          </Stack>
        </Card>
      </div>
    );
  },
};
