import {
  DatePicker,
  parseDate,
  parseDateTime,
} from '@burni-ui/react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import { INVALID_CONTROL, unsetOrBoolean } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const MARCH = parseDate('2026-03-09');
const APRIL = parseDate('2026-04-01');
const MEETING = parseDateTime('2026-03-09T09:30');

const meta = {
  title: 'Composites/DatePicker',
  component: DatePicker,
  tags: ['autodocs'],

  args: {
    label: 'Visit',
    hideLabel: false,
    value: MARCH,
    size: 'md',
    locale: 'en-US',
    timeZone: 'UTC',
    triggerLabel: 'Choose a date',
    emptyTimeLabel: 'No time',
    time: false,
    cancelLabel: 'Cancel',
    doneLabel: 'Done',
    onValueChange: fn(),
    required: false,
    readOnly: false,
    disabled: false,
  },

  argTypes: {
    value: {
      control: false,
      description: 'Controlled. Null is no date, or one with an empty segment.',
    },
    label: { control: 'text' },
    hideLabel: { control: 'boolean' },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
    },
    min: { control: false },
    max: { control: false },
    locale: { control: 'text' },
    timeZone: { control: 'text' },
    triggerLabel: { control: 'text' },
    emptyTimeLabel: {
      control: 'text',
      description: 'What a screen reader is told while no time is chosen.',
    },
    time: {
      control: false,
      description: 'Types and picks a time as well, and the value is a CalendarDateTime.',
    },
    modal: {
      ...unsetOrBoolean('on a phone'),
      description: 'Opens in the middle of the window, and holds the choice until Done. Unset, it does so on a phone.',
    },
    cancelLabel: { control: 'text' },
    doneLabel: { control: 'text' },
    defaultFocusedValue: { control: false },
    isDateUnavailable: { control: false },
    previousLabel: { control: false },
    nextLabel: { control: false },
    viewLabel: { control: false },
    dayLabel: { control: false },
    name: {
      control: 'text',
      description: 'A control with no name posts nothing.',
    },
    form: { control: 'text' },
    required: { control: 'boolean' },
    readOnly: { control: 'boolean' },
    disabled: { control: 'boolean' },
    invalid: INVALID_CONTROL,
    hint: {
      control: 'text',
      description: 'Guidance, wired as aria-describedby.',
    },
    error: {
      control: 'text',
      description: 'Wired as aria-errormessage. Passing one is what makes the field invalid.',
    },
    onValueChange: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <DatePicker
        {...args}
        onValueChange={(value) => {
          updateArgs({ value });
        }}
      />
    );
  },
} satisfies Meta<typeof DatePicker>;

export default meta;

export const Playground: Story = {};

export const Empty: Story = {
  args: {
    value: null,
    defaultFocusedValue: APRIL,
  },
};

export const Modal: Story = {
  args: { modal: true },
};

export const Time: Story = {
  args: {
    time: true,
    value: MEETING,
  },
};

export const TimeEmpty: Story = {
  args: {
    time: true,
    value: null,
    defaultFocusedValue: APRIL,
  },
};

// By the field in every window, a phone's too.
export const ByTheField: Story = {
  args: { modal: false },
};

export const TimeModal: Story = {
  args: {
    time: true,
    modal: true,
    value: MEETING,
  },
};

export const Locale: Story = {
  args: { locale: 'en-GB' },
};

export const WithHint: Story = {
  args: { hint: 'Weekdays only.' },
};

export const Invalid: Story = {
  args: {
    min: APRIL,
    error: 'Choose a day from April on.',
  },
};

export const Unavailable: Story = {
  args: {
    isDateUnavailable: (date) => {
      return date.day === MARCH.day;
    },
    error: 'That day is taken.',
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};
