import {
  Button,
  PasswordInput,
  Stack,
} from '@burni-ui/react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import { INVALID_CONTROL } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/PasswordInput',
  component: PasswordInput,
  tags: ['autodocs'],

  args: {
    value: 'correct horse battery',
    label: 'Passphrase',
    hideLabel: false,
    size: 'md',
    disabled: false,
    onValueChange: fn(),
    defaultVisible: false,
    ignorePasswordManagers: false,
    required: false,
    readOnly: false,
  },

  argTypes: {
    value: {
      control: 'text',
      description: 'Controlled. The machine owns whether the characters show, not what they are.',
    },
    label: { control: 'text' },
    hideLabel: { control: 'boolean' },
    placeholder: { control: 'text' },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
    },
    visible: {
      control: false,
      description: 'Controlled reveal, for a form that wants one eye for several fields.',
    },
    defaultVisible: { control: 'boolean' },
    autoComplete: {
      control: 'inline-radio',
      options: ['current-password', 'new-password'],
      description: 'new-password on a sign-up, so a manager offers to generate rather than fill.',
    },
    ignorePasswordManagers: {
      control: 'boolean',
      description: 'Marks the field for 1Password, LastPass, Bitwarden, Dashlane and Proton Pass.',
    },
    name: {
      control: 'text',
      description: 'A control with no name posts nothing.',
    },
    form: { control: 'text' },
    required: { control: 'boolean' },
    readOnly: { control: 'boolean' },
    maxLength: { control: 'number' },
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
    revealLabel: { control: 'text' },
    concealLabel: { control: 'text' },
    onValueChange: { table: { disable: true } },
    onVisibilityChange: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="bound">
        <PasswordInput
          {...args}
          onValueChange={(value) => {
            updateArgs({ value });
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof PasswordInput>;

export default meta;

export const Playground: Story = {};

export const Revealed: Story = {
  args: { defaultVisible: true },
};

export const NewPassword: Story = {
  args: {
    value: '',
    label: 'Choose a passphrase',
    placeholder: 'Four words you will remember',
    autoComplete: 'new-password',
    hint: 'Twelve characters or more. Length beats punctuation.',
  },
};

export const Invalid: Story = {
  args: {
    value: 'abc',
    error: 'Twelve characters, at least.',
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const InAForm: Story = {
  args: {
    value: '',
    name: 'passphrase',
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
          <PasswordInput
            {...args}
            onValueChange={(value) => {
              updateArgs({ value });
            }}
          />
          <Button type="submit">Sign in</Button>
        </Stack>
      </form>
    );
  },
};
