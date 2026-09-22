import {
  Button,
  Dialog,
  Stack,
} from '@linteljs/ui-react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Composites/Dialog',
  component: Dialog,
  tags: ['autodocs'],

  args: {
    open: false,
    title: 'Delete every session?',
    hideTitle: false,
    note: '1,284 transcripts and their indexes. This cannot be undone.',
    variant: 'dialog',
    size: 'md',
    dismissable: true,
    children: 'Everything under the current workspace, including archived runs.',
    onClose: fn(),
  },

  argTypes: {
    open: {
      control: 'boolean',
      description: 'Controlled. Nothing inside owns it.',
    },
    title: {
      control: 'text',
      description: 'Required. The accessible name.',
    },
    hideTitle: {
      control: 'boolean',
      description: 'Renders the title sr-only, for a dialog drawing its own heading.',
    },
    note: { control: 'text' },
    variant: {
      control: 'inline-radio',
      options: ['dialog', 'sheet'],
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      description: 'A width off the scale, not a class from the caller.',
    },
    dismissable: {
      control: 'boolean',
      description: 'False stops Escape and the scrim closing it, for a dialog that must be answered.',
    },
    footer: { table: { disable: true } },
    children: { table: { disable: true } },
    onClose: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <>
        <Button
          variant="primary"
          onClick={() => {
            updateArgs({ open: true });
          }}
        >
          Open dialog
        </Button>
        <Dialog
          {...args}
          onClose={() => {
            updateArgs({ open: false });
          }}
          footer={(
            <>
              <Button
                variant="ghost"
                onClick={() => {
                  updateArgs({ open: false });
                }}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  updateArgs({ open: false });
                }}
              >
                Delete
              </Button>
            </>
          )}
        />
      </>
    );
  },
} satisfies Meta<typeof Dialog>;

export default meta;

export const Playground: Story = {};

export const Open: Story = {
  args: { open: true },
};

export const Sheet: Story = {
  args: {
    open: true,
    variant: 'sheet',
    title: 'Session detail',
    note: undefined,
    children: (
      <Stack gap="sm">
        <p>Claude Code, 1,284 turns, $412.90.</p>
        <p>Last indexed an hour ago from ~/Projects/ai-manager.</p>
      </Stack>
    ),
  },
};

export const Sizes: Story = {
  args: {
    open: true,
    size: 'lg',
  },
};

export const MustBeAnswered: Story = {
  args: {
    open: true,
    dismissable: false,
    title: 'Your session expired',
    note: 'Escape and the scrim will not close this one.',
    children: 'Sign in again to keep indexing.',
  },
};

export const WithoutNote: Story = {
  args: {
    open: true,
    note: undefined,
  },
};

export const HiddenTitle: Story = {
  args: {
    open: true,
    hideTitle: true,
    children: (
      <Stack gap="sm">
        <h2>A heading the dialog drew itself</h2>
        <p>The title prop stays the accessible name.</p>
      </Stack>
    ),
  },
};
