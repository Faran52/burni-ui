import { Pagination } from '@linteljs/design-react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const PAGE_SIZES = {
  short: 10,
  medium: 25,
  long: 50,
  longest: 100,
};

const meta = {
  title: 'Composites/Pagination',
  component: Pagination,
  tags: ['autodocs'],

  args: {
    page: 2,
    count: 384,
    pageSize: 25,
    siblingCount: 1,
    showRange: true,
    compact: false,
    label: 'Sessions',
    sizeLabel: 'Rows per page',
    previousLabel: 'Previous page',
    nextLabel: 'Next page',
    onPageChange: fn(),
  },

  argTypes: {
    page: {
      control: { type: 'number' },
      description: 'One-based. Controlled, always.',
    },
    count: {
      control: { type: 'number' },
      description: 'Total rows, not total pages.',
    },
    pageSize: { control: { type: 'number' } },
    pageSizeOptions: { control: 'object' },
    siblingCount: {
      control: { type: 'number' },
      description: 'Pages shown either side of the current one.',
    },
    showRange: { control: 'boolean' },
    compact: {
      control: 'boolean',
      description: 'Two steps and a count. For a narrow container, not a narrow window.',
    },
    label: {
      control: 'text',
      description: 'Names the nav, so two on one page are distinguishable.',
    },
    sizeLabel: { control: 'text' },
    previousLabel: { control: 'text' },
    nextLabel: { control: 'text' },
    onPageSizeChange: {
      description: 'Omit it and no size control is drawn.',
      table: { disable: true },
    },
    formatRange: { table: { disable: true } },
    onPageChange: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <Pagination
        {...args}
        onPageChange={(page) => {
          updateArgs({ page });
        }}
      />
    );
  },
} satisfies Meta<typeof Pagination>;

export default meta;

export const Playground: Story = {};

export const WithPageSize: Story = {
  args: { pageSizeOptions: Object.values(PAGE_SIZES) },
  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <Pagination
        {...args}
        onPageChange={(page) => {
          updateArgs({ page });
        }}
        onPageSizeChange={(pageSize) => {
          updateArgs({
            pageSize,
            page: 1,
          });
        }}
      />
    );
  },
};

export const Compact: Story = {
  args: { compact: true },
};

export const WithoutRange: Story = {
  args: { showRange: false },
};

export const MoreSiblings: Story = {
  args: {
    page: 9,
    count: 5000,
    siblingCount: 3,
  },
};

export const OnePage: Story = {
  args: {
    page: 1,
    count: 12,
  },
};

export const EmptySource: Story = {
  args: {
    page: 1,
    count: 0,
  },
};

export const TranslatedRange: Story = {
  args: {
    formatRange: (from, to, count) => {
      return `${String(from)} to ${String(to)} of ${count.toLocaleString()} sessions`;
    },
  },
};
