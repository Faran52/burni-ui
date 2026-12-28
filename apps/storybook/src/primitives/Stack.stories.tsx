import {
  Button,
  Stack,
  Status,
} from '@linteljs/design-react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const GAPS = [
  'xs',
  'sm',
  'md',
  'lg',
] as const;
const ALIGNS = [
  'start',
  'center',
  'end',
  'stretch',
] as const;

const meta = {
  title: 'Primitives/Stack',
  component: Stack,
  tags: ['autodocs'],

  args: {
    direction: 'column',
    gap: 'md',
    wrap: false,
    children: 'Replaced by every story below.',
  },

  argTypes: {
    direction: {
      control: 'inline-radio',
      options: ['column', 'row'],
    },
    gap: {
      control: 'inline-radio',
      options: GAPS,
    },
    align: {
      control: 'inline-radio',
      options: ALIGNS,
      description: 'Defaults to centre in a row and stretch in a column.',
    },
    wrap: {
      control: 'boolean',
      description: 'A row only. A column has nothing to wrap onto.',
    },
    children: { table: { disable: true } },
  },
} satisfies Meta<typeof Stack>;

export default meta;

export const Playground: Story = {
  render: (args) => {
    return (
      <div className="bound">
        <Stack {...args}>
          <Button>One</Button>
          <Button>Two</Button>
          <Button variant="primary">Three</Button>
        </Stack>
      </div>
    );
  },
};

export const Gaps: Story = {
  render: (args) => {
    return (
      <Stack gap="lg">
        {GAPS
          .map((gap) => {
            return (
              <Stack
                key={gap}
                {...args}
                direction="row"
                gap={gap}
              >
                <Status>{gap}</Status>
                <Button size="sm">One</Button>
                <Button size="sm">Two</Button>
              </Stack>
            );
          })}
      </Stack>
    );
  },
};

export const Aligns: Story = {
  args: { direction: 'column' },
  render: (args) => {
    return (
      <div className="pane">
        {ALIGNS
          .map((align) => {
            return (
              <Stack
                key={align}
                {...args}
                align={align}
              >
                <Status>{align}</Status>
                <Button size="sm">A short one</Button>
                <Button size="sm">A considerably longer one</Button>
              </Stack>
            );
          })}
      </div>
    );
  },
};

export const Wrapped: Story = {
  args: {
    direction: 'row',
    wrap: true,
  },
  render: (args) => {
    return (
      <div className="bound">
        <Stack {...args}>
          {Array.from({ length: 9 }, (_, i) => {
            return <Button key={i} size="sm">{`Item ${String(i + 1)}`}</Button>;
          })}
        </Stack>
      </div>
    );
  },
};
