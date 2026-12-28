import {
  Button,
  PinInput,
  Stack,
} from '@linteljs/design-react';
import { useState } from 'react';
import { fn } from 'storybook/test';

import { INVALID_CONTROL } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/PinInput',
  component: PinInput,
  tags: ['autodocs'],

  args: {
    value: [
      '',
      '',
      '',
      '',
      '',
      '',
    ],
    count: 6,
    label: 'Verification code',
    hideLabel: false,
    type: 'numeric',
    otp: true,
    mask: false,
    disabled: false,
    onValueChange: fn(),
    autoFocus: false,
    autoSubmit: false,
    blurOnComplete: false,
    selectOnFocus: false,
    required: false,
    readOnly: false,
  },

  argTypes: {
    // updateArgs commits after Zag's flush, so focus returns to a stale cell and every second digit is lost.
    value: {
      control: false,
      description: 'Controlled, one string per cell.',
    },
    count: { control: 'number' },
    label: { control: 'text' },
    hideLabel: { control: 'boolean' },
    type: {
      control: 'inline-radio',
      options: [
        'numeric',
        'alphanumeric',
        'alphabetic',
      ],
      description: 'What a cell will accept. Anything else is refused as it is typed.',
    },
    otp: {
      control: 'boolean',
      description: 'Sets autocomplete=one-time-code, so a phone offers the code it just received.',
    },
    mask: {
      control: 'boolean',
      description: 'Draws the cells as password fields.',
    },
    placeholder: { control: 'text' },
    pattern: { control: 'text' },
    autoFocus: { control: 'boolean' },
    autoSubmit: {
      control: 'boolean',
      description: 'Submits the owning form once every cell is filled.',
    },
    blurOnComplete: { control: 'boolean' },
    selectOnFocus: { control: 'boolean' },
    name: {
      control: 'text',
      description: 'A control with no name posts nothing. The run posts as one string.',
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
    sanitizeValue: { table: { disable: true } },
    cellLabel: { table: { disable: true } },
    onValueChange: { table: { disable: true } },
    onValueComplete: { table: { disable: true } },
    onValueInvalid: { table: { disable: true } },
  },

  render: function Render(args) {
    const [value, setValue] = useState(args.value);

    return (
      <PinInput
        {...args}
        value={value}
        onValueChange={setValue}
      />
    );
  },
} satisfies Meta<typeof PinInput>;

export default meta;

export const Playground: Story = {};

export const Filled: Story = {
  args: { value: [
    '4',
    '8',
    '1',
    '5',
    '1',
    '6',
  ] },
};

export const Masked: Story = {
  args: {
    value: [
      '4',
      '8',
      '1',
      '5',
    ],
    count: 4,
    label: 'PIN',
    type: 'numeric',
    otp: false,
    mask: true,
  },
};

export const Alphanumeric: Story = {
  args: {
    value: [
      '',
      '',
      '',
      '',
      '',
    ],
    count: 5,
    label: 'Invite code',
    type: 'alphanumeric',
    otp: false,
    hint: 'Letters and digits. Pasting the whole code works.',
  },
};

export const Invalid: Story = {
  args: {
    value: [
      '4',
      '8',
      '1',
      '5',
      '1',
      '6',
    ],
    error: 'That code has expired.',
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const InAForm: Story = {
  args: {
    name: 'code',
    required: true,
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);

    return (
      <form
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <Stack gap="sm">
          <PinInput
            {...args}
            value={value}
            onValueChange={setValue}
          />
          <Button type="submit">Verify</Button>
        </Stack>
      </form>
    );
  },
};
