import { Calendar, parseDate } from '@burni-ui/react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const FIFTH = parseDate('2026-03-05');
const TWELFTH = parseDate('2026-03-12');
const TWENTIETH = parseDate('2026-03-20');
const WEEKEND = 6;

const meta = {
  title: 'Composites/Calendar',
  component: Calendar,
  tags: ['autodocs'],

  args: {
    label: 'Visit',
    value: [TWELFTH],
    onValueChange: fn(),
    selectionMode: 'single',
    defaultFocusedValue: TWELFTH,
    locale: 'en-US',
    timeZone: 'UTC',
    readOnly: false,
    disabled: false,
  },

  argTypes: {
    value: {
      control: false,
      description: 'Controlled. A range is its first day alone until the last one is picked.',
    },
    label: { control: 'text' },
    selectionMode: {
      control: 'inline-radio',
      options: ['single', 'range'],
    },
    defaultFocusedValue: {
      control: false,
      description: 'The month shown first when nothing is picked. Today’s, if left out.',
    },
    min: { control: false },
    max: { control: false },
    isDateUnavailable: { table: { disable: true } },
    locale: { control: 'text' },
    timeZone: {
      control: 'text',
      description: 'Decides which day is today.',
    },
    readOnly: { control: 'boolean' },
    disabled: { control: 'boolean' },
    previousLabel: { table: { disable: true } },
    nextLabel: { table: { disable: true } },
    viewLabel: { table: { disable: true } },
    dayLabel: { table: { disable: true } },
    onValueChange: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <Calendar
        {...args}
        onValueChange={(value) => {
          updateArgs({ value });
        }}
      />
    );
  },
} satisfies Meta<typeof Calendar>;

export default meta;

export const Playground: Story = {};

export const Range: Story = {
  args: {
    selectionMode: 'range',
    value: [FIFTH, TWELFTH],
  },
};

export const Limits: Story = {
  args: {
    min: FIFTH,
    max: TWENTIETH,
    isDateUnavailable: (date) => {
      const weekday = date
        .toDate('UTC')
        .getUTCDay();

      return weekday % WEEKEND === 0;
    },
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};
