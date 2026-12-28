import {
  Button,
  RadioGroup,
  Stack,
} from '@linteljs/design-react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import { INVALID_CONTROL } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const OPTIONS = [
  {
    value: 'off',
    label: 'Never',
  },
  {
    value: 'daily',
    label: 'Once a day',
  },
  {
    value: 'live',
    label: 'As it happens',
  },
];

const meta = {
  title: 'Primitives/RadioGroup',
  component: RadioGroup,
  tags: ['autodocs'],

  args: {
    options: OPTIONS,
    value: 'daily',
    label: 'Digest',
    hideLabel: false,
    orientation: 'vertical',
    disabled: false,
    onValueChange: fn(),
    required: false,
    readOnly: false,
  },

  argTypes: {
    options: { table: { disable: true } },
    value: {
      control: 'text',
      description: 'Controlled. null is nothing chosen yet, which a required group starts in.',
    },
    label: { control: 'text' },
    hideLabel: { control: 'boolean' },
    orientation: {
      control: 'inline-radio',
      options: ['vertical', 'horizontal'],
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
      <RadioGroup
        {...args}
        onValueChange={(value) => {
          updateArgs({ value });
        }}
      />
    );
  },
} satisfies Meta<typeof RadioGroup>;

export default meta;

export const Playground: Story = {};

export const Horizontal: Story = {
  args: { orientation: 'horizontal' },
};

export const WithHint: Story = {
  args: { hint: 'Applies to every project you watch.' },
};

export const Invalid: Story = {
  args: {
    value: null,
    error: 'Pick how often you want to hear from us.',
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const InAForm: Story = {
  args: {
    name: 'digest',
    required: true,
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <form
        className="bound"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <Stack gap="sm">
          <RadioGroup
            {...args}
            onValueChange={(value) => {
              updateArgs({ value });
            }}
          />
          <Button type="submit">Submit</Button>
        </Stack>
      </form>
    );
  },
};
