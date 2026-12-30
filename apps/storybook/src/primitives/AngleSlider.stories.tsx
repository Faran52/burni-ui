import { AngleSlider, type AngleSliderProps } from '@burni-ui/react';
import { type FC, useState } from 'react';
import { fn } from 'storybook/test';

import { INVALID_CONTROL } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

// A drag lives in React state: through updateArgs every move re-rendered the Controls panel too.
const HeldAngle: FC<AngleSliderProps> = (props) => {
  const [value, setValue] = useState(props.value);

  return (
    <AngleSlider
      {...props}
      value={value}
      onValueChange={setValue}
    />
  );
};

const meta = {
  title: 'Primitives/AngleSlider',
  component: AngleSlider,
  tags: ['autodocs'],

  args: {
    label: 'Angle',
    hideLabel: false,
    value: 135,
    step: 1,
    onValueChange: fn(),
    onValueCommit: fn(),
    formatValue: (value) => {
      return `${String(value)}°`;
    },
    readOnly: false,
    disabled: false,
  },

  argTypes: {
    value: {
      control: 'number',
      description: 'Controlled, in degrees from 0 to 359.',
    },
    label: { control: 'text' },
    hideLabel: { control: 'boolean' },
    step: { control: 'number' },
    name: {
      control: 'text',
      description: 'A control with no name posts nothing.',
    },
    form: { control: 'text' },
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
    formatValue: { table: { disable: true } },
    onValueChange: { table: { disable: true } },
    onValueCommit: { table: { disable: true } },
  },

  render: (args) => {
    return <HeldAngle key={args.value} {...args} />;
  },
} satisfies Meta<typeof AngleSlider>;

export default meta;

export const Playground: Story = {};

export const Steps: Story = {
  args: {
    step: 45,
    hint: 'In steps of 45 degrees.',
  },
};

export const Invalid: Story = {
  args: { error: 'Point the light down.' },
};

export const ReadOnly: Story = {
  args: { readOnly: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};
