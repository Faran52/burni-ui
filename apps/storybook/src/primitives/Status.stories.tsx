import { Status } from '@linteljs/design-react';

import { Mark } from '../partials/Mark.tsx';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const TONES = [
  'neutral',
  'info',
  'success',
  'warn',
  'error',
] as const;

const meta = {
  title: 'Primitives/Status',
  component: Status,
  tags: ['autodocs'],

  args: {
    children: 'Indexed',
    tone: 'neutral',
  },

  argTypes: {
    children: { control: 'text' },
    tone: {
      control: 'inline-radio',
      options: TONES,
      description: 'Neutral takes no colour at all.',
    },
    icon: { table: { disable: true } },
  },
} satisfies Meta<typeof Status>;

export default meta;

export const Playground: Story = {};

export const Tones: Story = {
  render: (args) => {
    return (
      <div className="row">
        {TONES
          .map((tone) => {
            return (
              <Status
                key={tone}
                {...args}
                tone={tone}
              >
                {tone}
              </Status>
            );
          })}
      </div>
    );
  },
};

export const WithIcon: Story = {
  args: { icon: <Mark name="folder" /> },
  render: (args) => {
    return (
      <div className="row">
        <Status {...args} tone="neutral">Workspace</Status>
        <Status {...args} tone="error">Unreadable</Status>
      </div>
    );
  },
};
