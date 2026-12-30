import {
  Button,
  Stack,
  Textarea,
} from '@burni-ui/react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import { INVALID_CONTROL } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/Textarea',
  component: Textarea,
  tags: ['autodocs'],

  args: {
    value: 'Be brief. Answer with the command, not an explanation of it.',
    label: 'System prompt',
    hideLabel: false,
    rows: 4,
    size: 'md',
    resizable: true,
    disabled: false,
    onValueChange: fn(),
    required: false,
    readOnly: false,
  },

  argTypes: {
    value: { control: 'text' },
    label: {
      control: 'text',
      description: 'Required. Rendered visibly, or as the accessible name when hidden.',
    },
    hideLabel: { control: 'boolean' },
    placeholder: {
      control: 'text',
      description: 'Never a substitute for the label.',
    },
    rows: {
      control: { type: 'number' },
      description: 'The starting height, in lines.',
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
    },
    resizable: {
      control: 'boolean',
      description: 'The reader’s handle. Off only where a taller box would break the layout.',
    },
    name: {
      control: 'text',
      description: 'Submitted with the form. Without it the value never reaches the server.',
    },
    form: { control: 'text' },
    required: { control: 'boolean' },
    readOnly: { control: 'boolean' },
    maxLength: { control: { type: 'number' } },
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
        <Textarea
          {...args}
          onValueChange={(value) => {
            updateArgs({ value });
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof Textarea>;

export default meta;

export const Playground: Story = {};

export const Small: Story = {
  args: { size: 'sm' },
};

export const WithHint: Story = {
  args: {
    hint: 'Sent ahead of every turn. Around 200 tokens is the sweet spot.',
    maxLength: 2000,
  },
};

export const Invalid: Story = {
  args: {
    value: '',
    error: 'A prompt cannot be empty.',
  },
};

export const Fixed: Story = {
  args: {
    resizable: false,
    rows: 6,
  },
};

export const ReadOnly: Story = {
  args: { readOnly: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const InAForm: Story = {
  args: { name: 'prompt' },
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
          <Textarea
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
