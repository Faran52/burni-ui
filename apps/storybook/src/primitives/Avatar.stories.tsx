import { Avatar } from '@linteljs/design-react';
import { fn } from 'storybook/test';

import FACE from '../../assets/svgs/face.svg';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/Avatar',
  component: Avatar,
  tags: ['autodocs'],

  args: {
    name: 'Faran Ali',
    size: 'md',
    onStatusChange: fn(),
  },

  argTypes: {
    name: {
      control: 'text',
      description: 'The accessible name in both states, and what the initials are read off.',
    },
    src: {
      control: 'text',
      description: 'Hidden until it loads. A broken address leaves the fallback in place.',
    },
    size: {
      control: 'inline-radio',
      options: [
        'sm',
        'md',
        'lg',
      ],
    },
    fallback: {
      description: 'Anything but initials: a monogram, a mark, an icon for a machine account.',
      table: { disable: true },
    },
    onStatusChange: { table: { disable: true } },
  },

  render: (args) => {
    return (
      <div className="row">
        <Avatar {...args} />
      </div>
    );
  },
} satisfies Meta<typeof Avatar>;

export default meta;

export const Playground: Story = {};

export const WithAnImage: Story = {
  args: { src: FACE },
};

export const BrokenImage: Story = {
  args: { src: '/nothing-is-here.png' },
};

export const OneWordName: Story = {
  args: { name: 'Codex' },
};

export const Sizes: Story = {
  render: (args) => {
    const sizes = [
      'sm',
      'md',
      'lg',
    ] as const;

    return (
      <div className="row">
        {sizes
          .map((size) => {
            return (
              <Avatar
                key={size}
                {...args}
                size={size}
              />
            );
          })}
      </div>
    );
  },
};

export const CustomFallback: Story = {
  args: {
    name: 'Claude Code',
    fallback: '◆',
  },
};
