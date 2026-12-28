import {
  Button,
  Card,
  Stack,
} from '@linteljs/design-react';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/Card',
  component: Card,
  tags: ['autodocs'],

  args: {
    title: 'Sessions',
    children: '1,284 turns across 12 sessions, indexed an hour ago.',
    disabled: false,
  },

  argTypes: {
    title: {
      control: 'text',
      description: 'The eyebrow. Absent prints nothing.',
    },
    href: {
      control: 'text',
      description: 'Renders the card as a link.',
    },
    disabled: {
      control: 'boolean',
      description: 'A disabled link is a span: not greyed and still focusable.',
    },
    onClick: { table: { disable: true } },
    action: { table: { disable: true } },
    children: { table: { disable: true } },
  },
} satisfies Meta<typeof Card>;

export default meta;

export const Playground: Story = {
  render: (args) => {
    return <div className="bound"><Card {...args} /></div>;
  },
};

export const Untitled: Story = {
  args: { title: undefined },
  render: (args) => {
    return <div className="bound"><Card {...args} /></div>;
  },
};

export const WithAction: Story = {
  args: { action: <Button size="sm" variant="ghost">Export</Button> },
  render: (args) => {
    return <div className="bound"><Card {...args} /></div>;
  },
};

export const Interactive: Story = {
  render: (args) => {
    return (
      <div className="pane">
        <Card
          {...args}
          title="A link"
          href="#sessions"
        >
          Renders an anchor, because it goes somewhere.
        </Card>
        <Card
          {...args}
          title="A button"
          onClick={fn()}
        >
          Renders a button, because it does something.
        </Card>
      </div>
    );
  },
};

export const Disabled: Story = {
  args: { disabled: true },
  render: (args) => {
    return (
      <div className="pane">
        <Card
          {...args}
          title="A disabled link"
          href="#sessions"
        >
          Falls back to a plain element rather than an unusable anchor.
        </Card>
        <Card
          {...args}
          title="A disabled button"
          onClick={fn()}
        >
          Same, and it takes no focus.
        </Card>
      </div>
    );
  },
};

export const Nested: Story = {
  render: (args) => {
    return (
      <div className="bound">
        <Card {...args} title="Workspace">
          <Stack gap="sm">
            <Card title="ai-manager">1,284 turns.</Card>
            <Card title="linteljs-ui">337 turns.</Card>
          </Stack>
        </Card>
      </div>
    );
  },
};
