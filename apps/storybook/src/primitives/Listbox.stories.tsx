import { Card, Listbox } from '@linteljs/design-react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const options = [
  {
    value: 'opus',
    label: 'Opus',
    detail: 'The deep one',
    group: 'Anthropic',
  },
  {
    value: 'sonnet',
    label: 'Sonnet',
    detail: 'The everyday one',
    group: 'Anthropic',
  },
  {
    value: 'haiku',
    label: 'Haiku',
    detail: 'The fast one',
    group: 'Anthropic',
  },
  {
    value: 'local',
    label: 'Local runner',
    group: 'On this machine',
    disabled: true,
  },
];

const meta = {
  title: 'Primitives/Listbox',
  component: Listbox,
  tags: ['autodocs'],

  args: {
    options,
    value: ['sonnet'],
    label: 'Models',
    hideLabel: false,
    selectionMode: 'single',
    disabled: false,
    deselectable: false,
    typeahead: true,
    loopFocus: false,
    orientation: 'vertical',
    maxHeight: '17rem',
    onValueChange: fn(),
    disallowSelectAll: false,
    selectOnHighlight: false,
  },

  argTypes: {
    options: { table: { disable: true } },
    value: { table: { disable: true } },
    label: {
      control: 'text',
      description: 'Names the list. Hidden, it stays the accessible name.',
    },
    hideLabel: { control: 'boolean' },
    selectionMode: {
      control: 'inline-radio',
      options: [
        'single',
        'multiple',
        'extended',
      ],
      description: 'Extended is the file-manager contract: shift for a run, meta for a scattered set.',
    },
    disabled: { control: 'boolean' },
    deselectable: {
      control: 'boolean',
      description: 'Escape clears the choice, and the list may hold none.',
    },
    disallowSelectAll: { control: 'boolean' },
    loopFocus: {
      control: 'boolean',
      description: 'Arrow past the last option and the first is highlighted.',
    },
    typeahead: {
      control: 'boolean',
      description: 'Typing jumps to the option that starts with it.',
    },
    selectOnHighlight: { control: 'boolean' },
    orientation: {
      control: 'inline-radio',
      options: ['vertical', 'horizontal'],
    },
    maxHeight: {
      control: 'text',
      description: 'Where the list starts scrolling instead of growing.',
    },
    highlightedValue: { table: { disable: true } },
    defaultHighlightedValue: { table: { disable: true } },
    onValueChange: { table: { disable: true } },
    onHighlightChange: { table: { disable: true } },
    onSelect: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="bound">
        <Listbox
          {...args}
          onValueChange={(value) => {
            updateArgs({ value });
          }}
        />
      </div>
    );
  },
} satisfies Meta<typeof Listbox>;

export default meta;

export const Playground: Story = {};

export const Multiple: Story = {
  args: {
    selectionMode: 'multiple',
    value: ['opus', 'haiku'],
  },
};

export const Extended: Story = {
  args: {
    selectionMode: 'extended',
    value: ['opus'],
  },
};

export const LabelHidden: Story = {
  args: { hideLabel: true },
};

export const Disabled: Story = {
  args: { disabled: true },
};

export const Bounded: Story = {
  args: {
    maxHeight: '8rem',
    options: [
      ...options,
      {
        value: 'gpt',
        label: 'Another vendor',
        group: 'Elsewhere',
      },
      {
        value: 'mock',
        label: 'Recorded fixtures',
        group: 'Elsewhere',
      },
    ],
  },
};

export const OnACard: Story = {
  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="bound">
        <Card title="Model">
          <Listbox
            {...args}
            onValueChange={(value) => {
              updateArgs({ value });
            }}
          />
        </Card>
      </div>
    );
  },
};
