import { BarRow, Status } from '@linteljs/ui-react';

import { BARS, formatCount } from '../fixtures.tsx';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/BarRow',
  component: BarRow,
  tags: ['autodocs'],

  args: {
    rows: BARS,
    label: 'Turns by agent',
    formatValue: formatCount,
  },

  argTypes: {
    rows: { control: 'object' },
    max: {
      control: { type: 'number' },
      description: 'The list owns the baseline. Absent takes the largest value present.',
    },
    label: { control: 'text' },
    formatValue: {
      description: 'The component never formats a figure it did not measure.',
      table: { disable: true },
    },
  },

  render: (args) => {
    return <div className="bound"><BarRow {...args} /></div>;
  },
} satisfies Meta<typeof BarRow>;

export default meta;

export const Playground: Story = {};

export const WithoutTrailing: Story = {
  args: {
    rows: BARS.map(({
      key,
      label,
      value,
    }) => {
      return {
        key,
        label,
        value,
      };
    }),
  },
};

export const FixedCeiling: Story = {
  args: { max: 4000 },
};

export const WithQualifier: Story = {
  args: {
    rows: BARS.map((row, index) => {
      return {
        ...row,
        qualifier: index === 0 ? <Status tone="warn">partial</Status> : undefined,
      };
    }),
  },
};

export const Money: Story = {
  args: {
    label: 'Spend by agent',
    rows: [
      {
        key: 'cc',
        label: 'claude-code',
        value: 412.9,
      },
      {
        key: 'cx',
        label: 'codex',
        value: 88.14,
      },
      {
        key: 'cu',
        label: 'cursor',
        value: 12.8,
      },
    ],
    formatValue: (value) => {
      return `$${value.toFixed(2)}`;
    },
  },
};

export const AllZero: Story = {
  args: {
    rows: [
      {
        key: 'cc',
        label: 'claude-code',
        value: 0,
      },
      {
        key: 'cx',
        label: 'codex',
        value: 0,
      },
    ],
  },
};
