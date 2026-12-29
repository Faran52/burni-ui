import { ColorPicker, type ColorPickerProps } from '@burni-ui/react';
import { type FC, useState } from 'react';
import { fn } from 'storybook/test';

import { INVALID_CONTROL } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

// A drag through updateArgs would draw the Controls panel again at every move.
const Owner: FC<ColorPickerProps> = ({
  value: initial,
  onValueChange,
  ...props
}) => {
  const [value, setValue] = useState(initial);

  return (
    <ColorPicker
      {...props}
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onValueChange(next);
      }}
    />
  );
};

const meta = {
  title: 'Primitives/ColorPicker',
  component: ColorPicker,
  tags: ['autodocs'],

  args: {
    label: 'Accent',
    hideLabel: false,
    value: '#0969da',
    size: 'md',
    alpha: false,
    onValueChange: fn(),
    readOnly: false,
    disabled: false,
  },

  argTypes: {
    value: {
      control: false,
      description: 'Controlled. Hex, rgb(), hsl() or a colour name.',
    },
    label: { control: 'text' },
    hideLabel: { control: 'boolean' },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
    },
    alpha: { control: 'boolean' },
    swatches: { control: 'object' },
    name: {
      control: 'text',
      description: 'A control with no name posts nothing.',
    },
    form: { control: 'text' },
    readOnly: { control: 'boolean' },
    disabled: { control: 'boolean' },
    invalid: INVALID_CONTROL,
    hint: { control: 'text' },
    error: { control: 'text' },
    onValueChange: { table: { disable: true } },
  },

  render: (args) => {
    return <Owner {...args} />;
  },
} satisfies Meta<typeof ColorPicker>;

export default meta;

export const Playground: Story = {};

export const Opacity: Story = {
  args: {
    alpha: true,
    value: '#0969da80',
  },
};

export const Swatches: Story = {
  args: {
    swatches: [
      {
        value: '#0969da',
        label: 'Blue',
      },
      {
        value: '#1a7f37',
        label: 'Green',
      },
      {
        value: '#cf222e',
        label: 'Red',
      },
    ],
  },
};

export const Invalid: Story = {
  args: {
    value: '#fafafa',
    error: 'Too pale to read on white.',
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};
