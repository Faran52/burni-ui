import { Button, SectionHeader } from '@linteljs/design-react';

import { Mark } from '../partials/Mark.tsx';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/SectionHeader',
  component: SectionHeader,
  tags: ['autodocs'],

  args: {
    label: 'Projects',
    casing: 'eyebrow',
    count: 12,
  },

  argTypes: {
    label: { control: 'text' },
    count: {
      control: 'number',
      description: 'A running total beside the label, grouped by the reader locale.',
    },
    casing: {
      control: 'inline-radio',
      options: ['eyebrow', 'plain'],
      description: 'eyebrow is a report section, plain is a sidebar column.',
    },
    icon: { table: { disable: true } },
    action: { table: { disable: true } },
    className: { table: { disable: true } },
  },
} satisfies Meta<typeof SectionHeader>;

export default meta;

export const Playground: Story = {
  render: (args) => {
    return <div className="bound"><SectionHeader {...args} /></div>;
  },
};

export const Casings: Story = {
  render: (args) => {
    return (
      <div className="bound">
        <SectionHeader {...args} casing="eyebrow" />
        <SectionHeader {...args} casing="plain" />
      </div>
    );
  },
};

export const Marked: Story = {
  render: (args) => {
    return (
      <div className="bound">
        <SectionHeader {...args} icon={<Mark name="folder" />} />
      </div>
    );
  },
};

export const WithAction: Story = {
  args: { count: 48_902 },
  render: (args) => {
    return (
      <div className="bound">
        <SectionHeader
          {...args}
          icon={<Mark name="folder" />}
          action={<Button size="sm" variant="ghost">Export</Button>}
        />
      </div>
    );
  },
};
