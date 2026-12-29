import { RatingGroup } from '@burni-ui/react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import { INVALID_CONTROL } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/RatingGroup',
  component: RatingGroup,
  tags: ['autodocs'],

  args: {
    label: 'Quality',
    hideLabel: false,
    value: 3,
    count: 5,
    allowHalf: false,
    onValueChange: fn(),
    required: false,
    readOnly: false,
    disabled: false,
  },

  argTypes: {
    value: {
      control: 'number',
      description: 'Controlled. 0 is no rating yet.',
    },
    label: { control: 'text' },
    hideLabel: { control: 'boolean' },
    count: { control: 'number' },
    allowHalf: { control: 'boolean' },
    valueLabel: { table: { disable: true } },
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
      <RatingGroup
        {...args}
        onValueChange={(value) => {
          updateArgs({ value });
        }}
      />
    );
  },
} satisfies Meta<typeof RatingGroup>;

export default meta;

export const Playground: Story = {};

export const Halves: Story = {
  args: {
    allowHalf: true,
    value: 3.5,
  },
};

export const WithHint: Story = {
  args: { hint: 'How the last build went.' },
};

export const Invalid: Story = {
  args: {
    value: 0,
    error: 'Choose a rating.',
  },
};

export const ReadOnly: Story = {
  args: {
    allowHalf: true,
    readOnly: true,
    value: 4.5,
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};
