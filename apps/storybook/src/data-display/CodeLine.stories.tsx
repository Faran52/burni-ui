import { CodeLine, ToastProvider } from '@burni-ui/react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Data display/CodeLine',
  component: CodeLine,
  tags: ['autodocs'],
  decorators: [
    (Story) => {
      return <ToastProvider><Story /></ToastProvider>;
    },
  ],

  args: { text: 'localhost:4321 is up' },

  argTypes: {
    text: {
      control: 'text',
      description: 'A string, never children: whitespace is the content, and JSX eats it.',
    },
    language: {
      control: 'text',
      description: 'Absent draws the text as it is, because output is not code. Any alias a fence carries otherwise.',
    },
    copyText: {
      control: 'text',
      description: 'What the button copies, where the text drawn is only a part of it.',
    },
    copyLabel: { control: 'text' },
    copiedLabel: { control: 'text' },
    className: { table: { disable: true } },
  },
} satisfies Meta<typeof CodeLine>;

export default meta;

export const Playground: Story = {
  render: (args) => {
    return <div className="bound"><CodeLine {...args} /></div>;
  },
};

export const Multiline: Story = {
  args: { text: 'Building project\n  1 warning suppressed\nBuild finished in 4.2s' },
  render: (args) => {
    return <div className="bound"><CodeLine {...args} /></div>;
  },
};

export const Wide: Story = {
  args: { text: 'pnpm --filter @burni-ui/design build && node scripts/buildStyles.ts && echo done' },
  render: (args) => {
    return <div className="bound"><CodeLine {...args} /></div>;
  },
};

export const Command: Story = {
  args: {
    text: 'pnpm add @burni-ui/design && echo "installed"',
    language: 'sh',
  },
  render: (args) => {
    return <div className="bound"><CodeLine {...args} /></div>;
  },
};
