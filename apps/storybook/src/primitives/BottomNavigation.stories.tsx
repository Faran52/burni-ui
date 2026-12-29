import { BottomNavigation } from '@burni-ui/react';

import { Mark } from '../partials/Mark.tsx';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/BottomNavigation',
  component: BottomNavigation,
  tags: ['autodocs'],

  args: {
    label: 'Main',
    current: '#search',
    items: [
      {
        label: 'Projects',
        href: '#projects',
        icon: <Mark name="folder" size="lg" />,
      },
      {
        label: 'Search',
        href: '#search',
        icon: <Mark name="search" size="lg" />,
      },
      {
        label: 'Sessions',
        href: '#sessions',
        icon: <Mark name="terminal" size="lg" />,
      },
    ],
  },

  argTypes: {
    items: {
      description: 'Three to five pages, each with an icon and a short label.',
      table: { disable: true },
    },
    current: {
      control: 'text',
      description: 'The href of the page you are on.',
    },
    label: {
      control: 'text',
      description: 'Names the landmark, which is how a reader jumps to it.',
    },
  },

  render: (args) => {
    return (
      <div className="bound">
        <BottomNavigation {...args} />
      </div>
    );
  },
} satisfies Meta<typeof BottomNavigation>;

export default meta;

export const Playground: Story = {};

export const FiveItems: Story = {
  args: {
    current: '#files',
    items: [
      {
        label: 'Projects',
        href: '#projects',
        icon: <Mark name="folder" size="lg" />,
      },
      {
        label: 'Search',
        href: '#search',
        icon: <Mark name="search" size="lg" />,
      },
      {
        label: 'Sessions',
        href: '#sessions',
        icon: <Mark name="terminal" size="lg" />,
      },
      {
        label: 'Files',
        href: '#files',
        icon: <Mark name="file" size="lg" />,
      },
      {
        label: 'Notifications and alerts',
        href: '#alerts',
        icon: <Mark name="warn" size="lg" />,
      },
    ],
  },
};
