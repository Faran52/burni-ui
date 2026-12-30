import {
  Card,
  ScrollArea,
  Stack,
} from '@burni-ui/react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const lines = [
  'Indexed 1,284 turns from ~/Projects/ai-manager.',
  'Skipped 14 turns with no transcript.',
  'Rebuilt the embedding table in 4.2s.',
  'Wrote 312 documents to the workspace index.',
  'Reconciled 8 sessions that moved since the last run.',
  'Pruned 41 documents whose sessions are gone.',
  'Verified the index against the manifest.',
  'Finished in 11.8s.',
];

const log = (
  <Stack gap="sm">
    {lines
      .map((line) => {
        return <span key={line}>{line}</span>;
      })}
  </Stack>
);

const meta = {
  title: 'Layout/ScrollArea',
  component: ScrollArea,
  tags: ['autodocs'],

  args: {
    label: 'Run log',
    maxHeight: '9rem',
    children: log,
  },

  argTypes: {
    label: {
      control: 'text',
      description: 'Required. For a screen reader alone, since the area takes the focus.',
    },
    maxHeight: {
      control: 'text',
      description: 'Where it starts scrolling rather than growing.',
    },
    children: { table: { disable: true } },
  },

  render: (args) => {
    return (
      <div className="bound">
        <ScrollArea {...args} />
      </div>
    );
  },
} satisfies Meta<typeof ScrollArea>;

export default meta;

export const Playground: Story = {};

// Nothing overflows, so no bar is drawn: the machine measures rather than guessing.
export const NothingToScroll: Story = {
  args: {
    maxHeight: '20rem',
    children: <span>One line, and room for twenty.</span>,
  },
};

export const BothAxes: Story = {
  args: {
    maxHeight: '9rem',
    children: (
      <Stack gap="sm">
        {lines
          .map((line) => {
            const style = { whiteSpace: 'nowrap' };

            return (
              <span key={line} style={style}>
                {line}
                {' '}
                {line}
              </span>
            );
          })}
      </Stack>
    ),
  },
};

export const OnACard: Story = {
  render: (args) => {
    return (
      <div className="bound">
        <Card title="Run log">
          <ScrollArea {...args} />
        </Card>
      </div>
    );
  },
};
