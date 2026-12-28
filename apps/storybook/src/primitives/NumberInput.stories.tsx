import { NumberInput, Stack } from '@linteljs/design-react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import { INVALID_CONTROL, unsetOrBoolean } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/NumberInput',
  component: NumberInput,
  tags: ['autodocs'],

  args: {
    value: '8',
    label: 'Concurrency',
    hideLabel: false,
    size: 'md',
    min: 1,
    max: 64,
    step: 1,
    disabled: false,
    onValueChange: fn(),
    allowMouseWheel: false,
    allowOverflow: false,
    focusInputOnChange: true,
    spinOnPress: true,
    required: false,
    readOnly: false,
  },

  argTypes: {
    value: {
      control: 'text',
      description: 'Controlled, and a string: 1. is a thing a caller can be holding.',
    },
    label: { control: 'text' },
    hideLabel: { control: 'boolean' },
    placeholder: { control: 'text' },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
    },
    min: { control: 'number' },
    max: { control: 'number' },
    step: { control: 'number' },
    largeStep: {
      control: 'number',
      description: 'Held Shift. Defaults to ten steps.',
    },
    smallStep: {
      control: 'number',
      description: 'Held Alt. Defaults to a tenth of a step.',
    },
    allowMouseWheel: { control: 'boolean' },
    allowOverflow: {
      control: 'boolean',
      description: 'Lets typing exceed the range, which the triggers never do.',
    },
    clampValueOnBlur: unsetOrBoolean('from allowOverflow'),
    focusInputOnChange: { control: 'boolean' },
    inputMode: {
      control: 'inline-radio',
      options: [
        'text',
        'tel',
        'numeric',
        'decimal',
      ],
      description: 'Which keyboard a phone offers.',
    },
    pattern: { control: 'text' },
    spinOnPress: {
      control: 'boolean',
      description: 'Holding a trigger repeats the step.',
    },
    formatOptions: {
      control: 'object',
      description: 'Handed to Intl.NumberFormat, so a currency or a percent needs no wrapper.',
    },
    name: {
      control: 'text',
      description: 'A control with no name posts nothing.',
    },
    form: { control: 'text' },
    required: { control: 'boolean' },
    readOnly: { control: 'boolean' },
    invalid: INVALID_CONTROL,
    disabled: { control: 'boolean' },
    hint: {
      control: 'text',
      description: 'Guidance, wired as aria-describedby.',
    },
    error: {
      control: 'text',
      description: 'Wired as aria-errormessage. Passing one is what makes the field invalid.',
    },
    incrementLabel: { control: 'text' },
    decrementLabel: { control: 'text' },
    onValueChange: { table: { disable: true } },
    onValueCommit: { table: { disable: true } },
    onValueInvalid: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="bound">
        <NumberInput
          {...args}
          onValueChange={(next) => {
            updateArgs({ value: next.value });
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof NumberInput>;

export default meta;

export const Playground: Story = {};

export const Sizes: Story = {
  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <Stack className="bound">
        <NumberInput
          {...args}
          size="sm"
          label="Small"
          onValueChange={(next) => {
            updateArgs({ value: next.value });
          }}
        />
        <NumberInput
          {...args}
          size="md"
          label="Medium"
          onValueChange={(next) => {
            updateArgs({ value: next.value });
          }}
        />
      </Stack>
    );
  },
};

export const Currency: Story = {
  args: {
    value: '19.5',
    label: 'Monthly cap',
    min: 0,
    max: 500,
    step: 0.5,
    formatOptions: {
      style: 'currency',
      currency: 'USD',
    },
  },
};

export const AtTheEndOfItsRange: Story = {
  args: { value: '64' },
};

export const WithHint: Story = {
  args: { hint: 'Workers run in parallel against one index.' },
};

export const Invalid: Story = {
  args: {
    value: '0',
    error: 'At least one worker is needed.',
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};
