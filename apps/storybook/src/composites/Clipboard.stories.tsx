import { Clipboard, ToastProvider } from '@linteljs/design-react';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Composites/Clipboard',
  component: Clipboard,
  tags: ['autodocs'],
  decorators: [
    (Story) => {
      return <ToastProvider><Story /></ToastProvider>;
    },
  ],

  args: {
    value: 'pnpm add @linteljs/design',
    copyLabel: 'Copy to clipboard',
    copiedLabel: 'Copied to clipboard',
    timeout: 3000,
    variant: 'ghost',
    size: 'sm',
    onStatusChange: fn(),
  },

  argTypes: {
    value: {
      control: 'text',
      description: 'What a click puts on the clipboard.',
    },
    copyLabel: {
      control: 'text',
      description: 'The accessible name and tooltip at rest.',
    },
    copiedLabel: {
      control: 'text',
      description: 'The accessible name once copied, and the text of the success toast.',
    },
    timeout: {
      control: 'number',
      description: 'How long the tick, the toast and the pause on the button last, in milliseconds.',
    },
    variant: {
      control: 'inline-radio',
      options: ['ghost', 'subtle'],
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
    },
    onStatusChange: { table: { disable: true } },
  },
} satisfies Meta<typeof Clipboard>;

export default meta;

export const Playground: Story = {};

export const Subtle: Story = {
  args: {
    variant: 'subtle',
    size: 'md',
  },
};
