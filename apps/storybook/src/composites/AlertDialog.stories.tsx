import { AlertDialog, Button } from '@burni-ui/react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Composites/AlertDialog',
  component: AlertDialog,
  tags: ['autodocs'],

  args: {
    open: false,
    title: 'Delete every session?',
    description: '1,284 transcripts and their indexes. This cannot be undone.',
    confirmLabel: 'Delete them',
    cancelLabel: 'Cancel',
    intent: 'destructive',
    size: 'sm',
    busy: false,
    onClose: fn(),
    onConfirm: fn(),
  },

  argTypes: {
    open: {
      control: 'boolean',
      description: 'Controlled. Nothing inside owns it.',
    },
    title: {
      control: 'text',
      description: 'The accessible name, and the question being asked.',
    },
    description: {
      control: 'text',
      description: 'Required: an alertdialog is announced whole, and this is the half that says why.',
    },
    confirmLabel: {
      control: 'text',
      description: 'Name the action, never OK. A screen reader reads the button on its own.',
    },
    cancelLabel: { control: 'text' },
    busy: {
      control: 'boolean',
      description: 'Momentary, while the confirm is in flight. Escape and the scrim stop working.',
    },
    busyLabel: { control: 'text' },
    dismissable: {
      control: 'boolean',
      description: 'Off for a question that must be answered: Escape and the scrim stop working.',
    },
    intent: {
      control: 'inline-radio',
      options: ['default', 'destructive'],
    },
    size: {
      control: 'inline-radio',
      options: [
        'sm',
        'md',
        'lg',
      ],
    },
    children: { table: { disable: true } },
    onClose: { table: { disable: true } },
    onConfirm: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <>
        <Button
          variant="destructive"
          onClick={() => {
            updateArgs({ open: true });
          }}
        >
          Delete every session
        </Button>
        <AlertDialog
          {...args}
          onClose={() => {
            updateArgs({ open: false });
          }}
          onConfirm={() => {
            updateArgs({ open: false });
          }}
        />
      </>
    );
  },
} satisfies Meta<typeof AlertDialog>;

export default meta;

export const Playground: Story = {};

export const Open: Story = {
  args: { open: true },
};

export const Busy: Story = {
  args: {
    open: true,
    busy: true,
    busyLabel: 'Deleting',
  },
};

export const NotDestructive: Story = {
  args: {
    open: true,
    intent: 'default',
    title: 'Reindex this workspace?',
    description: 'Indexing 1,284 transcripts takes about four minutes and runs in the background.',
    confirmLabel: 'Start indexing',
  },
};

export const WithDetail: Story = {
  args: {
    open: true,
    size: 'md',
    children: 'Archived runs go too, and the cold storage copy is deleted a day later.',
  },
};
