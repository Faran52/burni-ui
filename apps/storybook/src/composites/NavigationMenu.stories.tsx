import { Material, NavigationMenu } from '@burni-ui/react';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const ITEMS = [
  {
    value: 'product',
    label: 'Product',
    links: [
      {
        label: 'Runs',
        href: '#runs',
        detail: 'Every agent run, with what it changed and what it cost.',
      },
      {
        label: 'Sessions',
        href: '#sessions',
        detail: 'Pick up a conversation where it stopped.',
      },
      {
        label: 'Usage',
        href: '#usage',
        detail: 'Tokens and spend by day.',
      },
    ],
  },
  {
    value: 'docs',
    label: 'Docs',
    links: [
      {
        label: 'Getting started',
        href: '#start',
      },
      {
        label: 'Components',
        href: '#components',
        current: true,
      },
    ],
  },
  {
    value: 'pricing',
    label: 'Pricing',
    href: '#pricing',
  },
  {
    value: 'changelog',
    label: 'Changelog',
    href: '#changelog',
  },
];

const meta = {
  title: 'Composites/NavigationMenu',
  component: NavigationMenu,
  args: {
    items: ITEMS,
    label: 'Main',
    onValueChange: fn(),
    disableHoverTrigger: false,
    disableClickTrigger: false,
    disablePointerLeaveClose: false,
  },
  argTypes: {
    value: { control: false },
  },
} satisfies Meta<typeof NavigationMenu>;

export default meta;

export const Default: Story = {};

export const Open: Story = {
  args: { defaultValue: 'product' },
};

export const CurrentLink: Story = {
  args: { defaultValue: 'docs' },
};

export const PressOnly: Story = {
  args: { disableHoverTrigger: true },
};

export const Flat: Story = {
  args: { defaultValue: 'product' },
  render: (args) => {
    return (
      <Material tier="flat">
        <NavigationMenu {...args} />
      </Material>
    );
  },
};

export const RightToLeft: Story = {
  args: { defaultValue: 'docs' },
  render: (args) => {
    return (
      <Material dir="rtl">
        <NavigationMenu {...args} />
      </Material>
    );
  },
};
