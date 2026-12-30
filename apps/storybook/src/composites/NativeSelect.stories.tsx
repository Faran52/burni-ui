import {
  Button,
  NativeSelect,
  Stack,
} from '@burni-ui/react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import { AGENTS, INVALID_CONTROL } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Composites/NativeSelect',
  component: NativeSelect,
  tags: ['autodocs'],

  args: {
    options: AGENTS,
    value: 'cx',
    label: 'Agent, natively',
    placeholder: 'Choose',
    hideLabel: false,
    size: 'md',
    disabled: false,
    onValueChange: fn(),
  },

  argTypes: {
    options: { control: 'object' },
    value: { control: 'text' },
    label: { control: 'text' },
    hideLabel: { control: 'boolean' },
    placeholder: {
      control: 'text',
      description: 'Dimmer than a value, so an empty control does not read as filled in.',
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
    },
    name: { control: 'text' },
    form: { control: 'text' },
    required: { control: 'boolean' },
    disabled: { control: 'boolean' },
    invalid: INVALID_CONTROL,
    hint: { control: 'text' },
    error: {
      control: 'text',
      description: 'Wired as aria-errormessage. Passing one is what makes the field invalid.',
    },
    onValueChange: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="bound">
        <NativeSelect
          {...args}
          onValueChange={(value) => {
            updateArgs({ value });
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof NativeSelect>;

export default meta;

export const Playground: Story = {};

export const Empty: Story = {
  args: { value: null },
};

export const Small: Story = {
  args: { size: 'sm' },
};

export const LabelHidden: Story = {
  args: { hideLabel: true },
};

export const Flat: Story = {
  args: {
    options: AGENTS
      .map(({ value, label }) => {
        const option = {
          value,
          label,
        };

        return option;
      }),
  },
};

export const WithHint: Story = {
  args: { hint: 'The browser draws this list, so it follows the platform.' },
};

export const Invalid: Story = {
  args: {
    value: null,
    error: 'An agent is required.',
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const InAForm: Story = {
  args: {
    value: null,
    name: 'agent',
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
        <Stack gap="sm" align="start">
          <NativeSelect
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
