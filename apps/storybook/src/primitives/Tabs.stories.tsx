import { Tabs, TabsPanel } from '@linteljs/ui-react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import { Mark } from '../partials/Mark.tsx';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/Tabs',
  component: Tabs,
  subcomponents: { TabsPanel },
  tags: ['autodocs'],

  args: {
    label: 'Session detail',
    value: 'turns',
    iconOnly: false,
    orientation: 'horizontal',
    activationMode: 'automatic',
    items: [
      {
        value: 'turns',
        label: 'Turns',
      },
      {
        value: 'files',
        label: 'Files',
      },
      {
        value: 'cost',
        label: 'Cost',
        disabled: true,
      },
    ],
    onChange: fn(),
  },

  argTypes: {
    label: {
      control: 'text',
      description: 'Names the strip, so two on one page are distinguishable.',
    },
    value: {
      control: 'inline-radio',
      options: ['turns', 'files', 'cost'],
    },
    iconOnly: {
      control: 'boolean',
      description: 'The label stays the accessible name; only its text is hidden.',
    },
    orientation: {
      control: 'inline-radio',
      options: ['horizontal', 'vertical'],
    },
    activationMode: {
      control: 'inline-radio',
      options: ['automatic', 'manual'],
      description: 'Automatic moves focus and selection together. Manual waits for Enter or Space.',
    },
    items: { control: 'object' },
    children: { table: { disable: true } },
    onChange: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <Tabs
        {...args}
        onChange={(value) => {
          updateArgs({ value });
        }}
      >
        <TabsPanel value="turns">1,284 turns across 12 sessions.</TabsPanel>
        <TabsPanel value="files">42 files read, 8 written.</TabsPanel>
        <TabsPanel value="cost">$412.90 this month.</TabsPanel>
      </Tabs>
    );
  },
} satisfies Meta<typeof Tabs>;

export default meta;

export const Playground: Story = {};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
};

export const ManualActivation: Story = {
  args: { activationMode: 'manual' },
};

export const WithIcons: Story = {
  args: {
    items: [
      {
        value: 'turns',
        label: 'Turns',
        icon: <Mark name="search" />,
      },
      {
        value: 'files',
        label: 'Files',
        icon: <Mark name="folder" />,
      },
      {
        value: 'cost',
        label: 'Cost',
        disabled: true,
      },
    ],
  },
};

export const IconOnly: Story = {
  args: {
    iconOnly: true,
    items: [
      {
        value: 'turns',
        label: 'Turns',
        icon: <Mark name="search" />,
      },
      {
        value: 'files',
        label: 'Files',
        icon: <Mark name="folder" />,
      },
    ],
  },
};

export const WithoutPanels: Story = {
  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <Tabs
        {...args}
        onChange={(value) => {
          updateArgs({ value });
        }}
      />
    );
  },
};
