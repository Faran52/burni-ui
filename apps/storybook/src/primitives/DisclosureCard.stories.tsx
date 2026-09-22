import { DisclosureCard, Stack } from '@linteljs/ui-react';
import { useArgs } from 'storybook/preview-api';

import { FolderMark } from '../fixtures.tsx';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const TONES = ['neutral', 'warn', 'error'] as const;

const meta = {
  title: 'Primitives/DisclosureCard',
  component: DisclosureCard,
  tags: ['autodocs'],

  args: {
    summary: 'Tool execution',
    meta: 'git status',
    children: 'On branch main. Your branch is up to date with origin/main.',
    tone: 'neutral',
    orientation: 'vertical',
    defaultOpen: false,
  },

  argTypes: {
    summary: { control: 'text' },
    meta: { control: 'text' },
    tone: {
      control: 'inline-radio',
      options: TONES,
      description: 'Neutral takes no colour. There is deliberately no success tone.',
    },
    orientation: {
      control: 'inline-radio',
      options: ['vertical', 'horizontal'],
      description: 'Decided by what it sits in, not by taste.',
    },
    defaultOpen: {
      control: 'boolean',
      description: 'How a failure opens itself. Does not animate on first paint.',
    },
    open: {
      control: 'boolean',
      description: 'Controlled. Pass onOpenChange with it.',
    },
    icon: { table: { disable: true } },
    children: { table: { disable: true } },
    onOpenChange: { table: { disable: true } },
  },

  render: (args) => {
    return <div className="bound"><DisclosureCard {...args} /></div>;
  },
} satisfies Meta<typeof DisclosureCard>;

export default meta;

export const Playground: Story = {};

export const Tones: Story = {
  render: (args) => {
    return (
      <Stack gap="sm" className="bound">
        {TONES.map((tone) => {
          return (
            <DisclosureCard
              key={tone}
              {...args}
              tone={tone}
              summary={`A ${tone} record`}
            />
          );
        })}
      </Stack>
    );
  },
};

export const Horizontal: Story = {
  args: { orientation: 'horizontal' },
};

export const WithIcon: Story = {
  args: {
    icon: <FolderMark />,
    tone: 'warn',
  },
};

export const OpenByDefault: Story = {
  args: {
    tone: 'error',
    summary: 'Export failed',
    meta: 'ENOSPC',
    defaultOpen: true,
    children: 'The disk is full. 412 of 1,284 transcripts were written before it stopped.',
  },
};

export const Controlled: Story = {
  args: { open: true },
  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="bound">
        <DisclosureCard
          {...args}
          onOpenChange={(open) => {
            updateArgs({ open });
          }}
        />
      </div>
    );
  },
};
