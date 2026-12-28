import { Eyebrow, Stack } from '@linteljs/design-react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/Eyebrow',
  component: Eyebrow,
  tags: ['autodocs'],

  args: {
    children: 'Sessions',
    as: 'span',
    size: 'body',
    tone: 'neutral',
  },

  argTypes: {
    as: {
      control: 'select',
      options: [
        'h3',
        'h4',
        'p',
        'span',
        'dt',
      ],
      description: 'The element the label is. The type is fixed here either way.',
    },
    size: {
      control: 'inline-radio',
      options: ['body', 'figure'],
      description: 'body is a section label, figure is the smaller one beside a value.',
    },
    tone: {
      control: 'select',
      options: [
        'neutral',
        'info',
        'success',
        'warn',
        'error',
      ],
    },
    children: { control: 'text' },
    className: { table: { disable: true } },
    style: { table: { disable: true } },
  },
} satisfies Meta<typeof Eyebrow>;

export default meta;

export const Playground: Story = {};

export const Sizes: Story = {
  render: (args) => {
    return (
      <Stack gap="sm" align="start">
        <Eyebrow {...args} size="body">Sessions</Eyebrow>
        <Eyebrow {...args} size="figure">Turns indexed</Eyebrow>
      </Stack>
    );
  },
};

export const Tones: Story = {
  render: (args) => {
    return (
      <div className="row">
        <Eyebrow {...args} tone="neutral">Sessions</Eyebrow>
        <Eyebrow {...args} tone="info">Queued</Eyebrow>
        <Eyebrow {...args} tone="success">Indexed</Eyebrow>
        <Eyebrow {...args} tone="warn">Read only</Eyebrow>
        <Eyebrow {...args} tone="error">Failed</Eyebrow>
      </div>
    );
  },
};

export const AsAHeading: Story = {
  args: {
    as: 'h3',
    children: 'Report',
  },
};
