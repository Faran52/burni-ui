import { Editable } from '@burni-ui/react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import { INVALID_CONTROL } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Inputs/Editable',
  component: Editable,
  tags: ['autodocs'],

  args: {
    value: 'Nightly index',
    label: 'Run name',
    hideLabel: false,
    activationMode: 'focus',
    submitMode: 'both',
    selectOnFocus: true,
    autoResize: true,
    fill: false,
    disabled: false,
    onValueChange: fn(),
    defaultEdit: false,
    required: false,
    readOnly: false,
  },

  argTypes: {
    value: {
      control: 'text',
      description: 'Controlled. Fires through the typing, which is not the same as committing.',
    },
    label: { control: 'text' },
    hideLabel: { control: 'boolean' },
    placeholder: {
      control: 'text',
      description: 'A string, or an object with separate edit and preview wording.',
    },
    activationMode: {
      control: 'inline-radio',
      options: [
        'focus',
        'dblclick',
        'click',
        'none',
      ],
      description: 'What opens the input. none leaves it to the edit prop.',
    },
    submitMode: {
      control: 'inline-radio',
      options: [
        'enter',
        'blur',
        'both',
        'none',
      ],
      description: 'What commits. none leaves it to the save trigger.',
    },
    selectOnFocus: { control: 'boolean' },
    autoResize: {
      control: 'boolean',
      description: 'Grows the box to the text, so the preview and the input share a width.',
    },
    fill: {
      control: 'boolean',
      description: 'Takes the full width, with the two buttons at the end.',
    },
    edit: {
      control: false,
      description: 'Controlled edit mode.',
    },
    defaultEdit: { control: 'boolean' },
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
    editLabel: { control: 'text' },
    submitLabel: { control: 'text' },
    cancelLabel: { control: 'text' },
    onValueChange: { table: { disable: true } },
    onValueCommit: { table: { disable: true } },
    onValueRevert: { table: { disable: true } },
    onEditChange: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="bound">
        <Editable
          {...args}
          onValueChange={(value) => {
            updateArgs({ value });
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof Editable>;

export default meta;

export const Playground: Story = {};

export const Empty: Story = {
  args: {
    value: '',
    placeholder: 'Untitled run',
  },
};

export const Fill: Story = {
  args: { fill: true },
};

export const OnDoubleClick: Story = {
  args: {
    activationMode: 'dblclick',
    hint: 'Double click the name to rename it.',
  },
};

export const Invalid: Story = {
  args: {
    value: '',
    placeholder: 'Untitled run',
    error: 'A name is required.',
  },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const ReadOnly: Story = {
  args: { readOnly: true },
};

export const ReadOnlyOnClick: Story = {
  args: {
    readOnly: true,
    activationMode: 'click',
  },
};
