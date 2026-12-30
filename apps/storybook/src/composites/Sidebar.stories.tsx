import {
  Avatar,
  Material,
  Sidebar,
} from '@burni-ui/react';

import { Mark } from '../partials/Mark.tsx';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const FRAME = { height: 360 };

const GROUPS = [
  {
    value: 'start',
    links: [
      {
        label: 'Search',
        href: '#search',
        icon: <Mark name="search" />,
      },
      {
        label: 'Terminal',
        href: '#terminal',
        icon: <Mark name="terminal" />,
        current: true,
      },
    ],
  },
  {
    value: 'workspace',
    heading: 'Workspace',
    links: [
      {
        label: 'Projects',
        href: '#projects',
        icon: <Mark name="folder" />,
      },
      {
        label: 'Every document anybody has shared',
        href: '#documents',
        icon: <Mark name="file" />,
      },
    ],
  },
];

const meta = {
  title: 'Composites/Sidebar',
  component: Sidebar,
  args: {
    groups: GROUPS,
    label: 'Main',
    collapsed: false,
  },
  argTypes: {
    header: { control: false },
    footer: { control: false },
  },
  render: (args) => {
    return (
      <div style={FRAME}>
        <Sidebar {...args} />
      </div>
    );
  },
} satisfies Meta<typeof Sidebar>;

export default meta;

export const Default: Story = {};

export const Collapsed: Story = {
  args: { collapsed: true },
};

export const HeadAndFoot: Story = {
  args: {
    header: 'Acme',
    footer: <Avatar name="Ada Lovelace" size="sm" />,
  },
};

export const RightToLeft: Story = {
  args: { collapsed: true },
  render: (args) => {
    return (
      <Material dir="rtl">
        <div style={FRAME}>
          <Sidebar {...args} />
        </div>
      </Material>
    );
  },
};

const MIXED = [
  {
    value: 'mixed',
    links: [
      {
        label: 'Search',
        href: '#search',
        icon: <Mark name="search" />,
      },
      {
        label: 'Drafts',
        href: '#drafts',
      },
    ],
  },
];

const NAMES_ONLY = [
  {
    value: 'names',
    heading: 'Workspace',
    links: [
      {
        label: 'Projects',
        href: '#projects',
        current: true,
      },
      {
        label: 'Archive',
        href: '#archive',
      },
    ],
  },
];

export const SomeIcons: Story = {
  args: { groups: MIXED },
};

export const NoIcons: Story = {
  args: { groups: NAMES_ONLY },
};

export const NoIconsCollapsed: Story = {
  args: {
    groups: NAMES_ONLY,
    collapsed: true,
  },
};
