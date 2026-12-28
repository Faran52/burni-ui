import { Toggle } from '@linteljs/design-react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/Toggle',
  component: Toggle,
  tags: ['autodocs'],

  args: {
    pressed: false,
    label: 'Wrap lines',
    disabled: false,
    onPressedChange: fn(),
  },

  argTypes: {
    pressed: {
      control: 'boolean',
      description: 'Controlled. The component holds no state of its own.',
    },
    label: {
      control: 'text',
      description: 'The accessible name, and the text, unless children draws something else.',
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
    children: { table: { disable: true } },
    onPressedChange: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <Toggle
        {...args}
        onPressedChange={(pressed) => {
          updateArgs({ pressed });
        }}
      />
    );
  },
} satisfies Meta<typeof Toggle>;

export default meta;

export const Playground: Story = {};

export const Pressed: Story = {
  args: { pressed: true },
};

export const Disabled: Story = {
  args: {
    pressed: true,
    disabled: true,
  },
};

export const WithHint: Story = {
  args: { hint: 'Applies to the output pane only.' },
};

export const Invalid: Story = {
  args: { error: 'Wrapping is off for this language.' },
};
