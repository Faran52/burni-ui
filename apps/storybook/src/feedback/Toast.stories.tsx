import {
  Button,
  ToastProvider,
  type ToastRequest,
  useToast,
} from '@burni-ui/react';

import type { Meta, StoryObj } from '@storybook/react-vite';
import type { FC } from 'react';

interface PusherProps {
  readonly requests: readonly ToastRequest[];
}

type Story = StoryObj<typeof meta>;

const POSITIONS = [
  'top-start',
  'top-center',
  'top-end',
  'bottom-start',
  'bottom-center',
  'bottom-end',
] as const;

const REQUESTS: readonly ToastRequest[] = [
  {
    text: 'Session archived',
    detail: '1,284 turns moved to cold storage.',
    action: 'Undo',
  },
  {
    tone: 'info',
    text: 'Indexing started',
    detail: '12 workspaces queued.',
  },
  {
    tone: 'success',
    text: 'Export written',
    detail: '~/Downloads/sessions.csv',
  },
  {
    tone: 'warn',
    text: 'Partial index',
    detail: '3 transcripts were unreadable.',
  },
  {
    tone: 'error',
    text: 'Export failed',
    detail: 'The disk is full.',
  },
];

const Pusher: FC<PusherProps> = ({ requests }) => {
  const toast = useToast();

  return (
    <div className="row">
      {requests
        .map((request) => {
          return (
            <Button
              key={request.text}
              variant={request.tone === 'error' ? 'destructive' : 'subtle'}
              onClick={() => {
                toast.push(request);
              }}
            >
              {request.tone ?? 'neutral'}
            </Button>
          );
        })}
      <Button
        variant="ghost"
        onClick={() => {
          toast.dismiss();
        }}
      >
        Dismiss all
      </Button>
    </div>
  );
};

const meta = {
  title: 'Feedback/Toast',
  component: ToastProvider,
  tags: ['autodocs'],

  args: {
    position: 'bottom-end',
    max: 3,
    children: null,
  },

  argTypes: {
    position: {
      control: 'select',
      options: POSITIONS,
    },
    max: {
      control: { type: 'number' },
      description: 'Past this the oldest leaves to make room.',
    },
    closeLabel: {
      control: 'text',
      description: 'Names the close button of every toast. The kit\'s own wording is English.',
    },
    children: { table: { disable: true } },
  },

  render: (args) => {
    return (
      <ToastProvider {...args}>
        <Pusher requests={REQUESTS} />
      </ToastProvider>
    );
  },
} satisfies Meta<typeof ToastProvider>;

export default meta;

export const Playground: Story = {};

export const Tones: Story = {
  args: { max: 5 },
};

export const WithAction: Story = {
  render: (args) => {
    const requests = [REQUESTS[0] ?? { text: 'Session archived' }];

    return (
      <ToastProvider {...args}>
        <Pusher requests={requests} />
      </ToastProvider>
    );
  },
};

export const Persistent: Story = {
  render: (args) => {
    const requests: readonly ToastRequest[] = [{
      tone: 'error',
      text: 'Export failed',
      detail: 'Stays until it is dismissed.',
      duration: Number.MAX_SAFE_INTEGER,
    }];

    return (
      <ToastProvider {...args}>
        <Pusher
          requests={requests}
        />
      </ToastProvider>
    );
  },
};

export const TopCentre: Story = {
  args: { position: 'top-center' },
};

export const OverflowingTheStack: Story = {
  args: { max: 2 },
};

export const Translated: Story = {
  args: { closeLabel: 'Meldung schließen' },
  render: (args) => {
    const requests: readonly ToastRequest[] = [{
      text: 'Sitzung archiviert',
      detail: '1.284 Beiträge verschoben.',
    }];

    return (
      <ToastProvider {...args}>
        <Pusher requests={requests} />
      </ToastProvider>
    );
  },
};
