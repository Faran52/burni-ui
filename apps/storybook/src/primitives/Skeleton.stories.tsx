import {
  Card,
  Skeleton,
  Stack,
} from '@linteljs/design-react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/Skeleton',
  component: Skeleton,
  tags: ['autodocs'],

  args: {
    width: '100%',
    height: '9px',
    round: false,
  },

  argTypes: {
    width: {
      control: 'text',
      description: 'A cap, not a fixed measure: it still shrinks into a narrow column.',
    },
    height: { control: 'text' },
    round: { control: 'boolean' },
    style: { table: { disable: true } },
  },
} satisfies Meta<typeof Skeleton>;

export default meta;

export const Playground: Story = {
  render: (args) => {
    return <div className="bound"><Skeleton {...args} /></div>;
  },
};

export const Round: Story = {
  args: {
    width: '28px',
    height: '28px',
    round: true,
  },
};

export const Widths: Story = {
  render: (args) => {
    return (
      <Stack gap="sm" className="bound">
        <Skeleton {...args} width="40%" />
        <Skeleton {...args} width="80%" />
        <Skeleton {...args} width="60%" />
      </Stack>
    );
  },
};

export const LoadingCard: Story = {
  render: (args) => {
    return (
      <div className="bound">
        <Card title="Sessions">
          <Stack gap="sm">
            <div className="row">
              <Skeleton
                {...args}
                width="28px"
                height="28px"
                round
              />
              <Skeleton
                {...args}
                width="9rem"
                height="12px"
              />
            </div>
            <Skeleton {...args} />
            <Skeleton {...args} width="70%" />
            <Skeleton {...args} width="45%" />
          </Stack>
        </Card>
      </div>
    );
  },
};
