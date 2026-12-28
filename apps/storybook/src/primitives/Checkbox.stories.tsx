import { Checkbox, Stack } from '@linteljs/design-react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import { INVALID_CONTROL } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],

  args: {
    label: 'Every project',
    checked: true,
    size: 'md',
    disabled: false,
    value: 'on',
    onCheckedChange: fn(),
  },

  argTypes: {
    label: { control: 'text' },
    checked: {
      control: 'inline-radio',
      options: [
        true,
        false,
        'indeterminate',
      ],
      description: 'The whole state, so a caller can be handed back to indeterminate.',
    },
    detail: {
      control: 'text',
      description: 'Guidance under the label, wired as aria-describedby.',
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
    },
    disabled: { control: 'boolean' },
    invalid: INVALID_CONTROL,
    error: {
      control: 'text',
      description: 'Wired as aria-errormessage. Passing one is what makes the field invalid.',
    },
    name: { control: 'text' },
    value: { control: 'text' },
    form: { control: 'text' },
    onCheckedChange: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <Checkbox
        {...args}
        onCheckedChange={(checked) => {
          updateArgs({ checked });
        }}
      />
    );
  },
} satisfies Meta<typeof Checkbox>;

export default meta;

export const Playground: Story = {};

export const States: Story = {
  render: (args) => {
    return (
      <Stack gap="sm">
        <Checkbox
          {...args}
          checked
          label="Checked"
        />
        <Checkbox
          {...args}
          checked={false}
          label="Unchecked"
        />
        <Checkbox
          {...args}
          checked="indeterminate"
          label="Indeterminate"
        />
      </Stack>
    );
  },
};

export const Sizes: Story = {
  render: (args) => {
    return (
      <Stack gap="sm">
        <Checkbox
          {...args}
          size="sm"
          label="Small"
        />
        <Checkbox
          {...args}
          size="md"
          label="Medium"
        />
      </Stack>
    );
  },
};

export const WithDetail: Story = {
  args: {
    label: 'ai-manager',
    detail: '1,284 turns, last indexed an hour ago.',
  },
};

export const Invalid: Story = {
  args: {
    checked: false,
    label: 'I accept the retention policy',
    error: 'This has to be accepted before a run is scheduled.',
  },
};

export const Disabled: Story = {
  render: (args) => {
    return (
      <Stack gap="sm">
        <Checkbox
          {...args}
          disabled
          checked
          label="Disabled, checked"
        />
        <Checkbox
          {...args}
          disabled
          checked={false}
          label="Disabled, unchecked"
        />
      </Stack>
    );
  },
};
