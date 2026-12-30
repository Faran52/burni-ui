import {
  Button,
  FloatingPanel,
  Input,
  Select,
  Stack,
} from '@burni-ui/react';
import { type FC, useState } from 'react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import { AGENTS } from '../constants.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const NEAR = {
  x: 40,
  y: 40,
};

const FAR = {
  x: 220,
  y: 140,
};

// Its own component, so React state never re-renders the story function that calls useArgs.
const Filters: FC = () => {
  const [query, setQuery] = useState('');
  const [agent, setAgent] = useState<string | null>('cc');

  return (
    <Stack gap="md">
      <Input
        label="Find in the log"
        value={query}
        onValueChange={setQuery}
      />
      <Select
        label="Agent"
        options={AGENTS}
        value={agent}
        onValueChange={setAgent}
      />
    </Stack>
  );
};

const meta = {
  title: 'Composites/FloatingPanel',
  component: FloatingPanel,
  tags: ['autodocs'],

  args: {
    open: false,
    title: 'Build log',
    resizable: true,
    draggable: true,
    lockAspectRatio: false,
    allowOverflow: true,
    closeOnEscape: false,
    closeLabel: 'Close',
    minimizeLabel: 'Minimise',
    maximizeLabel: 'Maximise',
    restoreLabel: 'Restore',
    children: 'Twelve of forty files are done. The page behind stays in use.',
    onClose: fn(),
    onStageChange: fn(),
    onPositionChangeEnd: fn(),
    onSizeChangeEnd: fn(),
  },

  argTypes: {
    open: { control: false },
    children: { control: false },
    className: { control: false },
    size: { control: false },
    position: { control: false },
  },
} satisfies Meta<typeof FloatingPanel>;

export default meta;

// Moved by its title, sized by its edges and corners, and both by the machine alone.
export const Basic: Story = {
  argTypes: { open: { control: 'boolean' } },
  render: function Render(args) {
    const [, updateArgs] = useArgs();

    const show = () => {
      updateArgs({ open: true });
    };

    const hide = () => {
      args.onClose();
      updateArgs({ open: false });
    };

    return (
      <>
        <Button onClick={show}>Open the log</Button>
        <FloatingPanel {...args} onClose={hide} />
      </>
    );
  },
};

export const Open: Story = {
  args: { open: true },
};

// A popup opens over the panel, and not under it.
export const WithControls: Story = {
  args: {
    open: true,
    title: 'Filter the log',
    children: <Filters />,
  },
};

export const FixedSize: Story = {
  args: {
    open: true,
    resizable: false,
    defaultSize: {
      width: 280,
      height: 140,
    },
  },
};

// The one that was pressed last stands in front.
export const Several: Story = {
  args: { open: true },
  render: (args) => {
    return (
      <>
        <FloatingPanel
          {...args}
          defaultPosition={NEAR}
        />
        <FloatingPanel
          {...args}
          title="Test log"
          defaultPosition={FAR}
        />
      </>
    );
  },
};
