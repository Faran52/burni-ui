import {
  Panel,
  Stack,
  Status,
} from '@linteljs/design-react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/Panel',
  component: Panel,
  tags: ['autodocs'],

  args: {
    title: 'Usage',
    titleAs: 'h4',
    children: 'Indexing ran an hour ago and covered every workspace on disk.',
  },

  argTypes: {
    title: {
      control: 'text',
      description: 'A heading, which is what separates this from a Card: it can be navigated to.',
    },
    titleAs: {
      control: 'inline-radio',
      options: [
        'h2',
        'h3',
        'h4',
        'p',
        'span',
        'dt',
      ],
      description: 'The level the page outline needs, which no component can know for itself.',
    },
    children: { table: { disable: true } },
    className: { table: { disable: true } },
  },
} satisfies Meta<typeof Panel>;

export default meta;

export const Playground: Story = {
  render: (args) => {
    return <div className="bound"><Panel {...args} /></div>;
  },
};

export const Untitled: Story = {
  args: { title: undefined },
  render: (args) => {
    return <div className="bound"><Panel {...args} /></div>;
  },
};

export const Holding: Story = {
  render: (args) => {
    return (
      <div className="bound">
        <Panel {...args} title="Last run">
          <Stack gap="sm">
            <Status tone="success">1,284 turns indexed</Status>
            <Status tone="warn">12 transcripts skipped</Status>
            <Status tone="error">1 workspace unreadable</Status>
          </Stack>
        </Panel>
      </div>
    );
  },
};
