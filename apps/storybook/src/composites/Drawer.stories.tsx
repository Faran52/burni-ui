import {
  Button,
  Drawer,
  Input,
  Menu,
  Popover,
  Select,
  Stack,
  Switch,
} from '@burni-ui/react';
import { type FC, useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import { AGENTS } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

// Its own component, so React state never re-renders the story function that calls useArgs.
const Settings: FC = () => {
  const [folder, setFolder] = useState('~/Projects/ai-manager');
  const [calm, setCalm] = useState(false);

  return (
    <Stack gap="md">
      <Input
        label="History folder"
        value={folder}
        onValueChange={setFolder}
        literal
      />
      <Switch
        label="Reduce motion"
        checked={calm}
        onCheckedChange={setCalm}
        showLabel
      />
    </Stack>
  );
};

const Popups: FC = () => {
  const [agent, setAgent] = useState<string | null>('cc');

  const items = [
    {
      value: 'rename',
      label: 'Rename',
    },
    {
      value: 'archive',
      label: 'Archive',
    },
  ];

  return (
    <Stack gap="md">
      <Select
        label="Agent"
        options={AGENTS}
        value={agent}
        onValueChange={setAgent}
      />
      <Stack direction="row" gap="sm">
        <Popover trigger="Filters" title="Filter runs">
          Each popup opens inside the drawer, so a reader can reach it and focus stays in.
        </Popover>
        <Menu
          trigger="Actions"
          items={items}
          onSelect={fn()}
        />
      </Stack>
    </Stack>
  );
};

const meta = {
  title: 'Composites/Drawer',
  component: Drawer,
  tags: ['autodocs'],

  args: {
    open: false,
    title: 'Run settings',
    hideTitle: false,
    note: 'Applies to every run in this workspace.',
    side: 'end',
    size: 'md',
    dismissable: true,
    children: <Settings />,
    onClose: fn(),
  },

  argTypes: {
    open: {
      control: 'boolean',
      description: 'Controlled. Nothing inside owns it.',
    },
    title: {
      control: 'text',
      description: 'Required. The accessible name.',
    },
    hideTitle: {
      control: 'boolean',
      description: 'Renders the title sr-only, for a drawer drawing its own heading.',
    },
    note: { control: 'text' },
    side: {
      control: 'inline-radio',
      options: [
        'start',
        'end',
        'top',
        'bottom',
      ],
      description: 'The edge it comes from. `start` and `end` follow the reading direction.',
    },
    size: {
      control: 'inline-radio',
      options: [
        'sm',
        'md',
        'lg',
      ],
      description: 'A width off the scale, not a class from the caller.',
    },
    dismissable: {
      control: 'boolean',
      description: 'False stops Escape, the scrim and a swipe closing it.',
    },
    closeLabel: {
      control: 'text',
      description: 'The accessible name of the close button.',
    },
    footer: { table: { disable: true } },
    children: { table: { disable: true } },
    onClose: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    const close = (): void => {
      updateArgs({ open: false });
    };

    return (
      <>
        <Button
          variant="primary"
          onClick={() => {
            updateArgs({ open: true });
          }}
        >
          Open drawer
        </Button>
        <Drawer
          {...args}
          onClose={close}
          footer={(
            <>
              <Button variant="ghost" onClick={close}>Cancel</Button>
              <Button variant="primary" onClick={close}>Save changes</Button>
            </>
          )}
        />
      </>
    );
  },
} satisfies Meta<typeof Drawer>;

export default meta;

export const Playground: Story = {};

export const End: Story = {
  args: { open: true },
};

export const Start: Story = {
  args: {
    open: true,
    side: 'start',
    size: 'sm',
  },
};

export const Bottom: Story = {
  args: {
    open: true,
    side: 'bottom',
  },
};

export const Top: Story = {
  args: {
    open: true,
    side: 'top',
    size: 'lg',
  },
};

export const MustBeAnswered: Story = {
  args: {
    open: true,
    dismissable: false,
    title: 'Import is running',
    note: 'Escape, the scrim and a swipe will not close this one.',
    children: 'Stop the import or wait for it to finish.',
  },
};

export const HiddenTitle: Story = {
  args: {
    open: true,
    hideTitle: true,
    note: undefined,
    children: (
      <Stack gap="sm">
        <h2>A heading the drawer drew itself</h2>
        <p>The title prop stays the accessible name.</p>
      </Stack>
    ),
  },
};

export const WithPopups: Story = {
  args: {
    open: true,
    note: 'A select, a popover and a menu, each opened from inside the drawer.',
    children: <Popups />,
  },
};
