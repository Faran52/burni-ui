import { TimePicker } from '@burni-ui/react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import { INVALID_CONTROL } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Composites/TimePicker',
  component: TimePicker,
  tags: ['autodocs'],

  args: {
    label: 'Start',
    hideLabel: false,
    value: '09:30',
    size: 'md',
    locale: 'en-US',
    minuteStep: 5,
    triggerLabel: 'Choose a time',
    emptyTimeLabel: 'No time',
    onValueChange: fn(),
    required: false,
    readOnly: false,
    disabled: false,
  },

  argTypes: {
    value: {
      control: false,
      description: 'Controlled, as HH:mm. Null is no time, or one with an empty segment.',
    },
    label: { control: 'text' },
    hideLabel: { control: 'boolean' },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
    },
    min: { control: 'text' },
    max: { control: 'text' },
    locale: { control: 'text' },
    minuteStep: {
      control: 'number',
      description: 'The minutes from one stop of the dial to the next. Any minute can be typed.',
    },
    triggerLabel: { control: 'text' },
    emptyTimeLabel: {
      control: 'text',
      description: 'What a screen reader is told while no time is chosen.',
    },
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
      <TimePicker
        {...args}
        onValueChange={(value) => {
          updateArgs({ value });
        }}
      />
    );
  },
} satisfies Meta<typeof TimePicker>;

export default meta;

export const Playground: Story = {};

export const Empty: Story = {
  args: { value: null },
};

export const WholeDay: Story = {
  args: {
    value: '14:30',
    locale: 'de-DE',
  },
};

export const Modal: Story = {
  args: { modal: true },
};

export const Limits: Story = {
  args: {
    min: '08:30',
    max: '17:00',
    minuteStep: 15,
    hint: 'Between 8:30 AM and 5 PM.',
  },
};

export const Invalid: Story = {
  args: {
    min: '10:00',
    error: 'Choose a time from 10 AM on.',
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};
