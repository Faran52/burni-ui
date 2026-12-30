import { Timer } from '@burni-ui/react';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Data display/Timer',
  component: Timer,
  tags: ['autodocs'],

  args: {
    label: 'Tea',
    autoStart: false,
    onComplete: fn(),
  },

  argTypes: {
    label: {
      control: 'text',
      description: 'Names the time for a screen reader.',
    },
    countdownFrom: {
      control: 'number',
      description: 'In milliseconds, above zero. Absent makes it a stopwatch.',
    },
    autoStart: { control: 'boolean' },
    startLabel: { control: 'text' },
    pauseLabel: { control: 'text' },
    resumeLabel: { control: 'text' },
    resetLabel: { control: 'text' },
    completeLabel: {
      control: 'text',
      description: 'A screen reader hears this when a countdown runs out.',
    },
    onComplete: { table: { disable: true } },
  },
} satisfies Meta<typeof Timer>;

export default meta;

export const Playground: Story = {
  args: { countdownFrom: 180_000 },
};

export const Stopwatch: Story = {
  args: { label: 'Lap' },
};

export const Hours: Story = {
  args: {
    label: 'Exam',
    countdownFrom: 5_400_000,
  },
};
