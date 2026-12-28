import { Menu, type MenuItem } from '@linteljs/design-react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import { Mark } from '../partials/Mark.tsx';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const MENU_ITEMS: readonly MenuItem[] = [
  {
    value: 'newest',
    label: 'Newest first',
    checked: true,
    exclusive: true,
    group: 'Order',
  },
  {
    value: 'oldest',
    label: 'Oldest first',
    checked: false,
    exclusive: true,
    group: 'Order',
  },
  {
    value: 'errors',
    label: 'Errors only',
    checked: true,
    group: 'Filter',
  },
  {
    value: 'mine',
    label: 'Mine only',
    checked: false,
    group: 'Filter',
  },
  {
    value: 'stale',
    label: 'Stale only',
    disabled: true,
    group: 'Filter',
  },
  {
    value: 'export',
    label: 'Export',
    group: 'Actions',
    items: [
      {
        value: 'json',
        label: 'JSON',
        hint: '⌘J',
      },
      {
        value: 'csv',
        label: 'CSV',
        hint: '⌘E',
      },
    ],
  },
  {
    value: 'delete',
    label: 'Delete all',
    intent: 'destructive',
    group: 'Actions',
  },
];

const meta = {
  title: 'Composites/Menu',
  component: Menu,
  tags: ['autodocs'],

  args: {
    items: MENU_ITEMS,
    trigger: 'Order and filter',
    size: 'md',
    variant: 'subtle',
    align: 'start',
    onSelect: fn(),
  },

  argTypes: {
    items: { control: 'object' },
    trigger: {
      control: 'text',
      description: 'Content, not the button: the machine props have to land on the control.',
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
    },
    variant: {
      control: 'inline-radio',
      options: [
        'primary',
        'subtle',
        'ghost',
        'destructive',
      ],
    },
    align: {
      control: 'inline-radio',
      options: ['start', 'end'],
      description: 'Logical, so it flips in Arabic.',
    },
    label: {
      control: 'text',
      description: 'Required when the trigger has no text of its own.',
    },
    onSelect: { action: 'select' },
  },
} satisfies Meta<typeof Menu>;

export default meta;

export const Playground: Story = {};

export const Commands: Story = {
  args: {
    trigger: 'Actions',
    items: [
      {
        value: 'open',
        label: 'Open transcript',
      },
      {
        value: 'export',
        label: 'Export as JSON',
      },
      {
        value: 'archive',
        label: 'Archive',
        disabled: true,
      },
      {
        value: 'delete',
        label: 'Delete',
        intent: 'destructive',
      },
    ],
  },
};

export const WithIcons: Story = {
  args: {
    items: [
      {
        value: 'find',
        label: 'Find in transcript',
        icon: <Mark name="search" />,
        hint: '⌘F',
      },
      {
        value: 'reveal',
        label: 'Reveal in Finder',
        icon: <Mark name="folder" />,
        hint: '⌘R',
      },
    ],
  },
};

// Checkable rows are state, so the story has to hold it: static args cannot move a tick.
export const Checkable: Story = {
  args: {
    trigger: 'Filter',
    items: [
      {
        value: 'newest',
        label: 'Newest first',
        checked: true,
        exclusive: true,
        group: 'Order',
      },
      {
        value: 'oldest',
        label: 'Oldest first',
        checked: false,
        exclusive: true,
        group: 'Order',
      },
      {
        value: 'errors',
        label: 'Errors only',
        checked: true,
        group: 'Filter',
      },
      {
        value: 'mine',
        label: 'Mine only',
        checked: false,
        group: 'Filter',
      },
    ],
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <Menu
        {...args}
        onSelect={(value) => {
          const picked = args.items
            .find((item) => {
              return item.value === value;
            });

          updateArgs({
            items: args.items
              .map((item) => {
                if (item.checked === undefined) {
                  return item;
                }

                // One of a set turns the others off; a tick is its own.
                if (picked?.exclusive === true && item.group === picked.group) {
                  const nextItem = {
                    ...item,
                    checked: item.value === value,
                  };

                  return nextItem;
                }

                const nextItem = {
                  ...item,
                  checked: !item.checked,
                };

                return item.value === value
                  ? nextItem
                  : item;
              }),
          });
        }}
      />
    );
  },
};

export const Submenus: Story = {
  args: {
    trigger: 'Export',
    items: [
      {
        value: 'format',
        label: 'Format',
        items: [
          {
            value: 'json',
            label: 'JSON',
            hint: '⌘J',
          },
          {
            value: 'csv',
            label: 'CSV',
            hint: '⌘E',
          },
          {
            value: 'archive',
            label: 'Archive',
            items: [
              {
                value: 'zip',
                label: 'Zip',
              },
              {
                value: 'tar',
                label: 'Tarball',
              },
            ],
          },
        ],
      },
      {
        value: 'clipboard',
        label: 'Copy to clipboard',
      },
    ],
  },
};

export const WithDetail: Story = {
  args: {
    trigger: 'Open with',
    items: [
      {
        value: 'cc',
        label: 'Claude Code',
        detail: 'Anthropic',
      },
      {
        value: 'codex',
        label: 'Codex',
        detail: 'OpenAI',
      },
      {
        value: 'zed',
        label: 'Zed',
        detail: 'Zed Industries',
      },
      {
        value: 'terminal',
        label: 'Terminal',
      },
    ],
  },
};

export const Scrolling: Story = {
  args: {
    trigger: 'Move to',
    items: Array.from({ length: 24 }, (_, index) => {
      const item = {
        value: `project-${String(index + 1)}`,
        label: `Project ${String(index + 1)}`,
      };

      return item;
    }),
  },
};

export const AlignedToEnd: Story = {
  args: { align: 'end' },
  render: (args) => {
    const style = { justifyContent: 'flex-end' };

    return (
      <div className="row" style={style}>
        <Menu {...args} />
      </div>
    );
  },
};

export const IconTrigger: Story = {
  args: {
    trigger: <Mark name="search" />,
    label: 'Session actions',
    variant: 'ghost',
    size: 'sm',
  },
};

export const Sizes: Story = {
  render: (args) => {
    return (
      <div className="row">
        <Menu
          {...args}
          size="sm"
          trigger="Small"
        />
        <Menu
          {...args}
          size="md"
          trigger="Medium"
        />
        <Menu
          {...args}
          variant="primary"
          trigger="Primary"
        />
        <Menu
          {...args}
          variant="ghost"
          trigger="Ghost"
        />
      </div>
    );
  },
};
