import {
  Button,
  Slider,
  type SliderProps,
  Stack,
} from '@burni-ui/react';
import { type FC, useState } from 'react';
import { fn } from 'storybook/test';

import { INVALID_CONTROL } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

// A drag lives in React state: through updateArgs every move re-rendered the Controls panel too.
const HeldSlider: FC<SliderProps> = (props) => {
  const [value, setValue] = useState(props.value);

  return (
    <Slider
      {...props}
      value={value}
      onValueChange={setValue}
    />
  );
};

const meta = {
  title: 'Primitives/Slider',
  component: Slider,
  tags: ['autodocs'],

  args: {
    value: 62,
    label: 'Retention',
    min: 0,
    max: 100,
    step: 1,
    disabled: false,
    onValueChange: fn(),
  },

  argTypes: {
    value: { control: { type: 'number' } },
    label: { control: 'text' },
    min: { control: { type: 'number' } },
    max: { control: { type: 'number' } },
    step: { control: { type: 'number' } },
    disabled: { control: 'boolean' },
    invalid: INVALID_CONTROL,
    name: {
      control: 'text',
      description: 'Names the machine hidden input, so the value reaches a form submission.',
    },
    form: { control: 'text' },
    hint: { control: 'text' },
    error: {
      control: 'text',
      description: 'Wired as aria-errormessage. Passing one is what makes the field invalid.',
    },
    formatValue: {
      description: 'Renders the figure. Absent prints nothing.',
      table: { disable: true },
    },
    onValueCommit: { action: 'commit' },
    onValueChange: { table: { disable: true } },
  },

  render: (args) => {
    return (
      <div className="bound">
        <HeldSlider key={args.value} {...args} />
      </div>
    );
  },
} satisfies Meta<typeof Slider>;

export default meta;

export const Playground: Story = {};

export const WithFigure: Story = {
  args: {
    formatValue: (value) => {
      const rounded = String(Math.round(value));

      return `${rounded} days`;
    },
  },
};

export const Stepped: Story = {
  args: {
    value: 25,
    min: 0,
    max: 50,
    step: 5,
    formatValue: (value) => {
      return String(value);
    },
  },
};

export const WithHint: Story = {
  args: { hint: 'Transcripts older than this are moved to cold storage.' },
};

export const Invalid: Story = {
  args: {
    value: 0,
    error: 'Retention has to be at least one day.',
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const InAForm: Story = {
  args: {
    name: 'retention',
    formatValue: (value) => {
      const rounded = String(Math.round(value));

      return `${rounded} days`;
    },
  },
  render: (args) => {
    return (
      <form
        className="bound"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <Stack gap="sm">
          <HeldSlider key={args.value} {...args} />
          <Button type="submit">Submit</Button>
        </Stack>
      </form>
    );
  },
};
