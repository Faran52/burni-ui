import {
  Button,
  Dialog,
  Input,
  Menu,
  Popover,
  Select,
  Stack,
  Switch,
} from '@linteljs/design-react';
import { useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import { AGENTS } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';
import type { FC } from 'react';

type Story = StoryObj<typeof meta>;

// Its own component, so React state never re-renders the story function that calls useArgs.
const Settings: FC = () => {
  const [folder, setFolder] = useState('~/Projects/ai-manager');
  const [calm, setCalm] = useState(false);
  const [system, setSystem] = useState(true);

  return (
    <Stack gap="md">
      <Input
        label="History folder"
        value={folder}
        onInput={setFolder}
        literal
      />
      <Switch
        label="Reduce motion"
        checked={calm}
        onChange={setCalm}
        showLabel
      />
      <Switch
        label="Follow the system theme"
        checked={system}
        onChange={setSystem}
        showLabel
      />
      <p>
        The body scrolls and the head and foot stay pinned, which is the whole reason the tall variant
        variant exists. Tab through: focus cycles inside this surface and never reaches the page
        behind it.
      </p>
    </Stack>
  );
};

const Popups: FC = () => {
  const [agent, setAgent] = useState<string | null>('cc');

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
          Each popup opens inside the dialog, so a reader can reach it and focus stays in.
        </Popover>
        <Menu
          trigger="Actions"
          items={[
            {
              value: 'rename',
              label: 'Rename',
            },
            {
              value: 'archive',
              label: 'Archive',
            },
          ]}
          onSelect={fn()}
        />
      </Stack>
    </Stack>
  );
};

const meta = {
  title: 'Composites/Dialog',
  component: Dialog,
  tags: ['autodocs'],

  args: {
    open: false,
    title: 'Delete every session?',
    hideTitle: false,
    note: '1,284 transcripts and their indexes. This cannot be undone.',
    variant: 'dialog',
    size: 'md',
    dismissable: true,
    children: 'Everything under the current workspace, including archived runs.',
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
      description: 'Renders the title sr-only, for a dialog drawing its own heading.',
    },
    note: { control: 'text' },
    variant: {
      control: 'inline-radio',
      options: ['dialog', 'tall'],
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md', 'lg'],
      description: 'A width off the scale, not a class from the caller.',
    },
    dismissable: {
      control: 'boolean',
      description: 'False stops Escape and the scrim closing it, for a dialog that must be answered.',
    },
    closeLabel: {
      control: 'text',
      description: 'The accessible name of a tall dialog\'s close button.',
    },
    footer: { table: { disable: true } },
    children: { table: { disable: true } },
    onClose: { table: { disable: true } },
  },

  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <>
        <Button
          variant="primary"
          onClick={() => {
            updateArgs({ open: true });
          }}
        >
          Open dialog
        </Button>
        <Dialog
          {...args}
          onClose={() => {
            updateArgs({ open: false });
          }}
          footer={(
            <>
              <Button
                variant="ghost"
                onClick={() => {
                  updateArgs({ open: false });
                }}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  updateArgs({ open: false });
                }}
              >
                Delete
              </Button>
            </>
          )}
        />
      </>
    );
  },
} satisfies Meta<typeof Dialog>;

export default meta;

export const Playground: Story = {};

export const Open: Story = {
  args: { open: true },
};

export const Tall: Story = {
  args: {
    open: true,
    variant: 'tall',
    title: 'Settings',
    note: 'Applies to every workspace on this machine.',
    children: null,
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
          Open settings
        </Button>
        <Dialog
          {...args}
          onClose={close}
          footer={(
            <>
              <Button variant="ghost" onClick={close}>Cancel</Button>
              <Button variant="primary" onClick={close}>Save changes</Button>
            </>
          )}
        >
          <Settings />
        </Dialog>
      </>
    );
  },
};

export const Sizes: Story = {
  args: {
    open: true,
    size: 'lg',
  },
};

export const MustBeAnswered: Story = {
  args: {
    open: true,
    dismissable: false,
    title: 'Your session expired',
    note: 'Escape and the scrim will not close this one.',
    children: 'Sign in again to keep indexing.',
  },
};

export const WithoutNote: Story = {
  args: {
    open: true,
    note: undefined,
  },
};

export const HiddenTitle: Story = {
  args: {
    open: true,
    hideTitle: true,
    children: (
      <Stack gap="sm">
        <h2>A heading the dialog drew itself</h2>
        <p>The title prop stays the accessible name.</p>
      </Stack>
    ),
  },
};

export const WithPopups: Story = {
  args: {
    open: true,
    title: 'Run settings',
    note: 'A select, a popover and a menu, each opened from inside the dialog.',
    children: <Popups />,
  },
};
