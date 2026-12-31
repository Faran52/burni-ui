import {
  Card,
  ContextMenu,
  type MenuItem,
} from '@burni-ui/react';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const ITEMS: readonly MenuItem[] = [
  {
    value: 'copy',
    label: 'Copy path',
  },
  {
    value: 'rename',
    label: 'Rename',
  },
  {
    value: 'export',
    label: 'Export as',
    hint: 'PDF',
    items: [
      {
        value: 'pdf',
        label: 'PDF',
      },
      {
        value: 'csv',
        label: 'CSV',
      },
    ],
  },
  {
    value: 'delete',
    label: 'Delete',
    intent: 'destructive',
    group: 'Careful',
  },
];

const meta = {
  title: 'Navigation/ContextMenu',
  component: ContextMenu,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },

  args: {
    items: ITEMS,
    label: 'Session actions',
    children: <Card>Right click this card</Card>,
    onSelect: fn(),
    onOpenChange: fn(),
    closeOnSelect: true,
    typeahead: true,
    loopFocus: false,
  },

  argTypes: {
    items: { description: 'The same rows a Menu takes, submenus included.' },
    label: { description: 'Names the menu, which has no button to be named after.' },
    children: {
      control: false,
      description: 'The area that answers a right click, or a long press on a touch screen.',
    },
  },
} satisfies Meta<typeof ContextMenu>;

export default meta;

export const Default: Story = {};
