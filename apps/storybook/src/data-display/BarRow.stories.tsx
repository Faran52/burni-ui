import { BarRow, Status } from '@burni-ui/react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const BARS = [
  {
    key: 'cc',
    label: 'claude-code',
    value: 1284,
    trailing: '62%',
  },
  {
    key: 'cx',
    label: 'codex',
    value: 337,
    trailing: '17%',
  },
  {
    key: 'cu',
    label: 'cursor',
    value: 96,
    trailing: '5%',
  },
  {
    key: 'zd',
    label: 'zed',
    value: 42,
    trailing: '2%',
  },
];

const meta = {
  title: 'Data display/BarRow',
  component: BarRow,
  tags: ['autodocs'],

  args: {
    rows: BARS,
    label: 'Turns by agent',
    formatValue: (value) => {
      return value.toLocaleString();
    },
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
    rows: BARS
      .map(({
        key,
        label,
        value,
      }) => {
        const row = {
          key,
          label,
          value,
        };

        return row;
      }),
  },
};

export const FixedCeiling: Story = {
  args: { max: 4000 },
};

export const WithQualifier: Story = {
  args: {
    rows: BARS
      .map((row, index) => {
        const nextRow = {
          ...row,
          qualifier: index === 0 ? <Status tone="warn">partial</Status> : undefined,
        };

        return nextRow;
      }),
  },
};

export const LongLabels: Story = {
  args: {
    label: 'Calls by tool',
    rows: [
      {
        key: 'long',
        label: 'mcp__claude_ai_Notion__notion-calendar-list-calendar-resources-for-a-workspace',
        value: 212,
      },
      {
        key: 'short',
        label: 'Bash',
        value: 148,
      },
    ],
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
