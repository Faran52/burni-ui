import { ProgressCircular } from '@linteljs/design-react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/ProgressCircular',
  component: ProgressCircular,
  tags: ['autodocs'],

  args: {
    value: 62,
    label: 'Indexing sessions',
    showValue: true,
    size: 44,
    thickness: 4,
    min: 0,
    max: 100,
  },

  argTypes: {
    value: {
      control: { type: 'range' },
      description: 'Determinate. Null says it is working without saying how far.',
    },
    label: {
      control: 'text',
      description: 'The accessible name. A ring has no room to print it, so it is never drawn.',
    },
    showValue: {
      control: 'boolean',
      description: 'Prints the figure in the middle of the ring.',
    },
    size: {
      control: { type: 'number' },
      description: 'The diameter in pixels. The machine reads it back as --size.',
    },
    thickness: { control: { type: 'number' } },
    min: { control: { type: 'number' } },
    max: { control: { type: 'number' } },
    formatOptions: { table: { disable: true } },
    locale: { control: 'text' },
    translations: { table: { disable: true } },
  },

  render: (args) => {
    return (
      <div className="row">
        <ProgressCircular {...args} />
      </div>
    );
  },
} satisfies Meta<typeof ProgressCircular>;

export default meta;

export const Playground: Story = {};

export const Indeterminate: Story = {
  args: {
    value: null,
    showValue: false,
  },
};

export const Complete: Story = {
  args: { value: 100 },
};

export const Sizes: Story = {
  render: (args) => {
    return (
      <div className="row">
        <ProgressCircular
          {...args}
          size={28}
          thickness={3}
          showValue={false}
        />
        <ProgressCircular {...args} />
        <ProgressCircular
          {...args}
          size={72}
          thickness={6}
        />
      </div>
    );
  },
};

export const InAButtonRow: Story = {
  args: {
    size: 18,
    thickness: 2.5,
    showValue: false,
    label: 'Saving',
  },
};
