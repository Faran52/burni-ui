import { Accordion, Card } from '@linteljs/design-react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const items = [
  {
    value: 'scope',
    summary: 'Scope',
    meta: '3 filters',
    content: 'Every session under ~/Projects/ai-manager, including archived runs.',
  },
  {
    value: 'schedule',
    summary: 'Schedule',
    meta: 'Nightly',
    content: 'Runs at 02:00 local time, and again on demand.',
  },
  {
    value: 'output',
    summary: 'Output',
    content: 'Transcripts land in the workspace index, one document per turn.',
  },
];

const meta = {
  title: 'Primitives/Accordion',
  component: Accordion,
  tags: ['autodocs'],

  args: {
    items,
    defaultValue: ['scope'],
    multiple: false,
    collapsible: true,
    disabled: false,
    orientation: 'vertical',
    onValueChange: fn(),
  },

  argTypes: {
    items: { table: { disable: true } },
    value: {
      description: 'Controlled. Leave it off and the machine owns which sections are open.',
      table: { disable: true },
    },
    defaultValue: { table: { disable: true } },
    multiple: {
      control: 'boolean',
      description: 'A set with more than one open at a time.',
    },
    collapsible: {
      control: 'boolean',
      description: 'False and the open section cannot be closed, only replaced.',
    },
    disabled: { control: 'boolean' },
    orientation: {
      control: 'inline-radio',
      options: ['vertical', 'horizontal'],
      description: 'Which arrow keys walk the set.',
    },
    mark: {
      description: 'Replaces the chevron. It still turns.',
      table: { disable: true },
    },
    onValueChange: { table: { disable: true } },
    onFocusChange: { table: { disable: true } },
  },

  render: (args) => {
    return (
      <div className="bound">
        <Accordion {...args} />
      </div>
    );
  },
} satisfies Meta<typeof Accordion>;

export default meta;

export const Playground: Story = {};

export const Multiple: Story = {
  args: {
    multiple: true,
    defaultValue: ['scope', 'schedule'],
  },
};

export const AlwaysOne: Story = {
  args: { collapsible: false },
};

export const WithADisabledSection: Story = {
  args: {
    items: [
      ...items.slice(0, 2),
      {
        value: 'output',
        summary: 'Output',
        content: 'Transcripts land in the workspace index, one document per turn.',
        disabled: true,
      },
    ],
  },
};

export const Controlled: Story = {
  args: { value: ['schedule'] },
  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="bound">
        <Accordion
          {...args}
          onValueChange={(value) => {
            updateArgs({ value });
          }}
        />
      </div>
    );
  },
};

export const OnACard: Story = {
  render: (args) => {
    return (
      <div className="bound">
        <Card title="Indexing">
          <Accordion {...args} />
        </Card>
      </div>
    );
  },
};
