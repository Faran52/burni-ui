import { Field } from '@burni-ui/react';

import { INVALID_CONTROL } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/Field',
  component: Field,
  tags: ['autodocs'],

  args: {
    label: 'Accent',
    hideLabel: false,
    required: false,
    children: (control) => {
      return (
        <input
          type="color"
          defaultValue="#3b82f6"
          {...control}
        />
      );
    },
  },

  argTypes: {
    children: { table: { disable: true } },
    label: { control: 'text' },
    hideLabel: { control: 'boolean' },
    required: {
      control: 'boolean',
      description: 'Marks the label, and reaches the control.',
    },
    invalid: INVALID_CONTROL,
    hint: {
      control: 'text',
      description: 'Guidance, wired as aria-describedby.',
    },
    error: {
      control: 'text',
      description: 'Wired as aria-errormessage. Passing one is what makes the field invalid.',
    },
  },
} satisfies Meta<typeof Field>;

export default meta;

export const Playground: Story = {};

export const Required: Story = {
  args: { required: true },
};

export const WithHint: Story = {
  args: { hint: 'Buttons and links take this colour.' },
};

export const Invalid: Story = {
  args: { error: 'Too pale to read on white.' },
};
