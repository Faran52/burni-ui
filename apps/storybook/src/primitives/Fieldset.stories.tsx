import {
  Checkbox,
  Fieldset,
  Input,
  RadioGroup,
} from '@burni-ui/react';
import { fn } from 'storybook/test';

import { INVALID_CONTROL } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const SPEEDS = [
  {
    value: 'standard',
    label: 'Standard',
  },
  {
    value: 'express',
    label: 'Express',
  },
];

const meta = {
  title: 'Primitives/Fieldset',
  component: Fieldset,
  tags: ['autodocs'],

  args: {
    label: 'Delivery',
    disabled: false,
    children: (
      <>
        <Input
          label="Street"
          value="12 Canal Road"
          onValueChange={fn()}
        />
        <RadioGroup
          label="Speed"
          options={SPEEDS}
          value="standard"
          onValueChange={fn()}
        />
        <Checkbox
          label="Leave it with a neighbour"
          checked
          onCheckedChange={fn()}
        />
      </>
    ),
  },

  argTypes: {
    children: { table: { disable: true } },
    label: { control: 'text' },
    disabled: {
      control: 'boolean',
      description: 'Disables every control inside, the caller’s own included.',
    },
    invalid: INVALID_CONTROL,
    hint: {
      control: 'text',
      description: 'Guidance for the whole set, wired as aria-describedby.',
    },
    error: {
      control: 'text',
      description: 'Wired as aria-errormessage. Passing one is what makes the set invalid.',
    },
  },

  render: (args) => {
    return (
      <div className="bound">
        <Fieldset {...args} />
      </div>
    );
  },
} satisfies Meta<typeof Fieldset>;

export default meta;

export const Playground: Story = {};

export const WithHint: Story = {
  args: { hint: 'We only deliver on weekdays.' },
};

export const Invalid: Story = {
  args: { error: 'No courier goes to this address.' },
};

export const Disabled: Story = {
  args: { disabled: true },
};
