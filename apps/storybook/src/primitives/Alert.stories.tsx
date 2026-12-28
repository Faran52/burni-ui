import { Alert, Stack } from '@linteljs/design-react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/Alert',
  component: Alert,
  tags: ['autodocs'],

  args: {
    children: 'The index is a day old, so these counts may be behind.',
    tone: 'error',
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
