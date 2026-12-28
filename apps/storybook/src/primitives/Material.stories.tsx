import {
  Button,
  Card,
  Input,
  Material,
  Stack,
  Status,
} from '@linteljs/design-react';
import { fn } from 'storybook/test';

import type { Meta, StoryObj } from '@storybook/react-vite';
import type { FC } from 'react';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/Material',
  component: Material,
  tags: ['autodocs'],

  args: {
    tier: 'chrome',
    children: 'Replaced by every story below.',
  },

  argTypes: {
    tier: {
      control: 'inline-radio',
      options: ['chrome', 'flat'],
      description: 'Read by every component below through useMaterialTier.',
    },
    dir: {
      control: 'inline-radio',
      options: ['ltr', 'rtl'],
      description: 'Handed to every Zag machine below, which flips its arrow keys and parts.',
    },
    children: { table: { disable: true } },
  },

  parameters: {
    docs: {
      description: {
        component: 'The toolbar Tier control sets this globally. These stories set it locally, so'
          + ' both tiers can be read side by side.',
      },
    },
  },
} satisfies Meta<typeof Material>;

export default meta;

const Surface: FC = () => {
  return (
    <Card title="Sessions" action={<Button size="sm" variant="ghost">Export</Button>}>
      <Stack gap="sm">
        <div className="row">
          <Button variant="primary">Primary</Button>
          <Button>Subtle</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Delete</Button>
        </div>
        <Input
          value="~/Projects/ai-manager"
          onInput={fn()}
          label="Workspace"
          literal
        />
        <div className="row">
          <Status tone="success">Indexed</Status>
          <Status tone="warn">Partial</Status>
          <Status tone="error">Failed</Status>
        </div>
      </Stack>
    </Card>
  );
};

export const Playground: Story = {
  render: (args) => {
    return <div className="bound"><Material {...args}><Surface /></Material></div>;
  },
};

export const Tiers: Story = {
  render: () => {
    return (
      <div className="pane">
        <Material tier="chrome"><Surface /></Material>
        <Material tier="flat"><Surface /></Material>
      </div>
    );
  },
};
