import { Badge, Marquee } from '@burni-ui/react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const NAMES = [
  'Projects',
  'Sessions',
  'Worktrees',
  'Reviews',
  'Budgets',
  'Schedules',
  'Transcripts',
  'Permissions',
  'Notifications',
  'Integrations',
];

const badges = NAMES
  .map((name) => {
    const badge = <Badge>{name}</Badge>;

    const item = {
      id: name,
      content: badge,
    };

    return item;
  });

const links = NAMES
  .map((name) => {
    const link = <a href={`#${name.toLowerCase()}`}>{name}</a>;

    const item = {
      id: name,
      content: link,
    };

    return item;
  });

const few = badges
  .filter((badge) => {
    return badge.id.startsWith('P');
  });

const meta = {
  title: 'Data display/Marquee',
  component: Marquee,
  tags: ['autodocs'],

  args: {
    label: 'What it keeps track of',
    items: badges,
    side: 'start',
    speed: 50,
    spacing: '1rem',
    paused: false,
  },

  argTypes: {
    items: {
      description: 'Read once, though they are drawn twice to close the loop.',
      table: { disable: true },
    },
    label: {
      control: 'text',
      description: 'Names the region.',
    },
    side: {
      control: 'inline-radio',
      options: ['start', 'end'],
      description: 'The edge the items move towards.',
    },
    speed: {
      control: 'number',
      description: 'In pixels a second.',
    },
    spacing: {
      control: 'text',
      description: 'The gap between two items, as a CSS length.',
    },
    paused: {
      control: 'boolean',
      description: 'Stops it. The pointer and the keyboard stop it by themselves.',
    },
  },

  render: (args) => {
    return (
      <div className="bound">
        <Marquee {...args} />
      </div>
    );
  },
} satisfies Meta<typeof Marquee>;

export default meta;

export const Playground: Story = {};

export const Links: Story = {
  args: { items: links },
};

export const TowardsTheEnd: Story = {
  args: { side: 'end' },
};

export const FewItems: Story = {
  args: { items: few },
};

export const Paused: Story = {
  args: { paused: true },
};
