import { QRCode } from '@burni-ui/react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Data display/QRCode',
  component: QRCode,
  tags: ['autodocs'],

  args: {
    value: 'https://burni.dev',
    label: 'Opens burni.dev',
    size: 160,
  },

  argTypes: {
    value: {
      control: 'text',
      description: 'What a scan reads, up to 2,331 bytes.',
    },
    label: {
      control: 'text',
      description: 'Says where the code leads. A screen reader hears this and nothing of the value.',
    },
    size: {
      control: 'number',
      description: 'The side in pixels, quiet zone included.',
    },
  },
} satisfies Meta<typeof QRCode>;

export default meta;

export const Playground: Story = {};

export const Large: Story = {
  args: {
    value: 'WIFI:T:WPA;S:Guests;P:open sesame;;',
    label: 'Joins the guest Wi-Fi',
    size: 240,
  },
};
