import {
  Alert,
  Button,
  Stack,
} from '@burni-ui/react';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Feedback/Alert',
  component: Alert,
  tags: ['autodocs'],

  args: {
    children: 'The index is a day old, so these counts may be behind.',
    tone: 'error',
    live: false,
  },

  argTypes: {
    tone: {
      control: 'select',
      options: [
        'neutral',
        'info',
        'success',
        'warn',
        'error',
      ],
      description: 'Error is something that failed, warn is something to know before acting.',
    },
    children: { control: 'text' },
    title: { control: 'text' },
    live: {
      control: 'boolean',
      description: 'Read out by a screen reader as it appears: at once for an error, politely for the rest.',
    },
    action: { control: false },
    onDismiss: { control: false },
    className: { table: { disable: true } },
  },
} satisfies Meta<typeof Alert>;

export default meta;

export const Playground: Story = {
  render: (args) => {
    return <div className="bound"><Alert {...args} /></div>;
  },
};

export const Tones: Story = {
  render: (args) => {
    return (
      <Stack gap="sm" className="bound">
        <Alert {...args} tone="neutral">A note, which takes no colour and draws no mark.</Alert>
        <Alert {...args} tone="info">Indexing runs nightly at 02:00.</Alert>
        <Alert {...args} tone="success">All 1,284 turns were indexed.</Alert>
        <Alert {...args} tone="warn">The workspace is read only.</Alert>
        <Alert {...args} tone="error">Indexing failed after 12 turns.</Alert>
      </Stack>
    );
  },
};

export const Long: Story = {
  render: (args) => {
    return (
      <div className="bound">
        <Alert {...args}>
          The session could not be read: the transcript file was written by a newer
          agent version than this workspace knows how to parse.
        </Alert>
      </div>
    );
  },
};

const NARROW = { width: 280 };

export const Notice: Story = {
  args: {
    title: 'Your storage is almost full',
    children: 'New sessions stop syncing when it runs out.',
    action: <Button size="sm">Manage storage</Button>,
    onDismiss: fn(),
  },
  render: (args) => {
    return (
      <Stack gap="sm" className="bound">
        <Alert {...args} tone="neutral" />
        <Alert {...args} tone="info" />
        <Alert {...args} tone="success" />
        <Alert {...args} tone="warn" />
        <Alert {...args} tone="error" />
      </Stack>
    );
  },
};

export const NoticeOnAPhone: Story = {
  args: {
    ...Notice.args,
    tone: 'warn',
  },
  render: (args) => {
    return <div style={NARROW}><Alert {...args} /></div>;
  },
};
