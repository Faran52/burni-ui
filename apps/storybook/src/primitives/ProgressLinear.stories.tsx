import { Card, ProgressLinear } from '@linteljs/design-react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/ProgressLinear',
  component: ProgressLinear,
  tags: ['autodocs'],

  args: {
    value: 62,
    label: 'Indexing sessions',
    hideLabel: false,
    showValue: true,
    min: 0,
    max: 100,
    orientation: 'horizontal',
  },

  argTypes: {
    value: {
      control: { type: 'range' },
      description: 'Determinate. Null says it is working without saying how far.',
    },
    label: {
      control: 'text',
      description: 'Names the readout. Hidden, it stays the accessible name.',
    },
    hideLabel: { control: 'boolean' },
    showValue: { control: 'boolean' },
    min: { control: { type: 'number' } },
    max: { control: { type: 'number' } },
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
    },
    formatOptions: {
      description: 'Intl.NumberFormat options. A byte count is not a percentage.',
      table: { disable: true },
    },
    locale: { control: 'text' },
    translations: { table: { disable: true } },
  },

  render: (args) => {
    return (
      <div className="bound">
        <ProgressLinear {...args} />
      </div>
    );
  },
} satisfies Meta<typeof ProgressLinear>;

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

export const LabelHidden: Story = {
  args: {
    hideLabel: true,
    showValue: false,
  },
};

export const AByteCount: Story = {
  args: {
    label: 'Downloading transcripts',
    value: 184,
    max: 512,
    formatOptions: {
      style: 'unit',
      unit: 'megabyte',
    },
  },
};

export const Vertical: Story = {
  args: {
    orientation: 'vertical',
    showValue: false,
  },
  render: (args) => {
    return (
      <div className="row">
        <ProgressLinear {...args} value={30} />
        <ProgressLinear {...args} value={62} />
        <ProgressLinear {...args} value={95} />
      </div>
    );
  },
};

export const OnACard: Story = {
  render: (args) => {
    return (
      <div className="bound">
        <Card title="Workspace">
          <ProgressLinear {...args} />
        </Card>
      </div>
    );
  },
};
