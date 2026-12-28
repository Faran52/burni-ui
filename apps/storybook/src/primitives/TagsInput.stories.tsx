import {
  Button,
  Stack,
  TagsInput,
} from '@linteljs/design-react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import { INVALID_CONTROL } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/TagsInput',
  component: TagsInput,
  tags: ['autodocs'],

  args: {
    value: [
      'react',
      'zag',
      'stylex',
    ],
    label: 'Topics',
    hideLabel: false,
    placeholder: 'Add a topic',
    size: 'md',
    disabled: false,
    onValueChange: fn(),
    allowOverflow: false,
    addOnPaste: false,
    allowDuplicates: false,
    editable: true,
    autoFocus: false,
    required: false,
    readOnly: false,
  },

  argTypes: {
    value: {
      control: 'object',
      description: 'Controlled. The tags are the caller’s; what is half typed is the machine’s.',
    },
    label: { control: 'text' },
    hideLabel: { control: 'boolean' },
    placeholder: {
      control: 'text',
      description: 'Shown only while there are no tags.',
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
    },
    max: { control: 'number' },
    allowOverflow: {
      control: 'boolean',
      description: 'Keeps a tag past max and marks the field invalid, rather than refusing it.',
    },
    maxLength: {
      control: 'number',
      description: 'Per tag, not for the list.',
    },
    delimiter: {
      control: 'text',
      description: 'Ends a tag, and splits a pasted string.',
    },
    addOnPaste: { control: 'boolean' },
    allowDuplicates: { control: 'boolean' },
    editable: {
      control: 'boolean',
      description: 'Enter or a double click reopens a tag for editing.',
    },
    blurBehavior: {
      control: 'inline-radio',
      options: ['clear', 'add'],
      description: 'What a half typed tag does when the field loses focus.',
    },
    autoFocus: { control: 'boolean' },
    name: {
      control: 'text',
      description: 'A control with no name posts nothing. The tags post as one string.',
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
    clearLabel: { control: 'text' },
    removeLabel: { table: { disable: true } },
    validate: { table: { disable: true } },
    sanitizeValue: { table: { disable: true } },
    onValueChange: { table: { disable: true } },
    onInputValueChange: { table: { disable: true } },
    onValueInvalid: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="bound">
        <TagsInput
          {...args}
          onValueChange={(value) => {
            updateArgs({ value });
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof TagsInput>;

export default meta;

export const Playground: Story = {};

export const Empty: Story = {
  args: { value: [] },
};

export const Capped: Story = {
  args: {
    max: 3,
    hint: 'Three at most.',
  },
};

export const PastTheCap: Story = {
  args: {
    value: [
      'react',
      'zag',
      'stylex',
      'motion',
    ],
    max: 3,
    allowOverflow: true,
    hint: 'Three at most.',
  },
};

export const Pasteable: Story = {
  args: {
    value: [],
    addOnPaste: true,
    hint: 'Paste a comma separated list and it splits.',
  },
};

export const Invalid: Story = {
  args: {
    value: [],
    error: 'At least one topic.',
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const InAForm: Story = {
  args: {
    name: 'topics',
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
          <TagsInput
            {...args}
            onValueChange={(value) => {
              updateArgs({ value });
            }}
          />
          <Button type="submit">Save</Button>
        </Stack>
      </form>
    );
  },
};
