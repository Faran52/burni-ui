import { ToggleGroup } from '@linteljs/design-react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const ITEMS = [
  {
    value: 'bold',
    label: 'Bold',
  },
  {
    value: 'italic',
    label: 'Italic',
  },
  {
    value: 'underline',
    label: 'Underline',
  },
];

const meta = {
  title: 'Primitives/ToggleGroup',
  component: ToggleGroup,
  tags: ['autodocs'],

  args: {
    items: ITEMS,
    value: ['bold'],
    label: 'Emphasis',
    multiple: false,
    orientation: 'horizontal',
    deselectable: true,
    loopFocus: true,
    rovingFocus: true,
    disabled: false,
    onValueChange: fn(),
  },

  argTypes: {
    items: { table: { disable: true } },
    value: {
      control: 'object',
      description: 'Controlled, and a list even when only one can be on.',
    },
    label: {
      control: 'text',
      description: 'Names the set, since the group draws no label of its own.',
    },
    multiple: {
      control: 'boolean',
      description: 'Items become pressed buttons rather than radios.',
    },
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
    },
    deselectable: {
      control: 'boolean',
      description: 'Ignored while multiple, which the machine documents.',
    },
    loopFocus: { control: 'boolean' },
    rovingFocus: {
      control: 'boolean',
      description: 'One tab stop for the whole group, arrows between items.',
    },
    disabled: { control: 'boolean' },
    hint: {
      control: 'text',
      description: 'Guidance, wired as aria-describedby.',
    },
    error: {
      control: 'text',
      description: 'Wired as aria-errormessage. Passing one is what makes the control invalid.',
    },
    onValueChange: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <ToggleGroup
        {...args}
        onValueChange={(value) => {
          updateArgs({ value });
        }}
      />
    );
  },
} satisfies Meta<typeof ToggleGroup>;

export default meta;

export const Playground: Story = {};

export const Multiple: Story = {
  args: {
    multiple: true,
    value: ['bold', 'underline'],
  },
};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const WithHint: Story = {
  args: { hint: 'Applies to the selection.' },
};

export const Invalid: Story = {
  args: {
    value: [],
    error: 'Pick at least one.',
  },
};
