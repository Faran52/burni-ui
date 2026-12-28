import {
  Button,
  Card,
  LinkOverlay,
  Stack,
  Status,
} from '@linteljs/design-react';

import type { Meta, StoryObj } from '@storybook/react-vite';
import type { CSSProperties } from 'react';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/LinkOverlay',
  component: LinkOverlay,
  tags: ['autodocs'],

  args: {
    href: '#session-1284',
    external: false,
    children: 'Claude Code, 1,284 turns',
  },

  argTypes: {
    href: { control: 'text' },
    external: {
      control: 'boolean',
      description: 'Opens a new tab, and drops the opener with rel=noreferrer.',
    },
    children: {
      control: 'text',
      description: 'The link text, which stays the accessible name however large the hit area gets.',
    },
    onClick: { table: { disable: true } },
  },

  render: (args) => {
    return (
      <div className="bound">
        <Card>
          <Stack gap="xs">
            <strong><LinkOverlay {...args} /></strong>
            <span>Last indexed an hour ago from ~/Projects/ai-manager.</span>
          </Stack>
        </Card>
      </div>
    );
  },
} satisfies Meta<typeof LinkOverlay>;

export default meta;

export const Playground: Story = {};

export const External: Story = {
  args: {
    href: 'https://zagjs.com',
    external: true,
    children: 'Zag',
  },
};

export const BesideOtherControls: Story = {
  render: (args) => {
    const style: CSSProperties = { position: 'relative' };

    return (
      <div className="bound">
        <Card>
          <Stack gap="sm">
            <strong><LinkOverlay {...args} /></strong>
            <span>Anything else clickable has to be positioned, or the overlay covers it.</span>
            <div className="row" style={style}>
              <Status tone="warn">Two failures</Status>
              <Button variant="ghost">Rerun</Button>
            </div>
          </Stack>
        </Card>
      </div>
    );
  },
};
