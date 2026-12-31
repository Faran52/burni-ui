import { Disclosure, Stack } from '@burni-ui/react';
import { useState } from 'react';
import { useArgs } from 'storybook/preview-api';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Data display/Disclosure',
  component: Disclosure,
  tags: ['autodocs'],

  args: {
    summary: 'What the indexer reads',
    children: 'Every transcript under the workspace root, plus the session index beside it.',
    meta: '4 paths',
    size: 'md',
    markStatic: false,
    defaultOpen: false,
  },

  argTypes: {
    summary: {
      control: 'text',
      description: 'Has to be worth reading closed, because most of them never get opened.',
    },
    meta: {
      control: 'text',
      description: 'The one figure that decides whether to open it.',
    },
    size: {
      control: 'inline-radio',
      options: ['sm', 'md'],
      description: 'Small is as wide as its summary, or the full width when it has a meta.',
    },
    mark: {
      control: 'text',
      description: 'Replaces the chevron.',
    },
    markStatic: {
      control: 'boolean',
      description: 'For a mark that means two things rather than one turned: a plus against a minus.',
    },
    defaultOpen: {
      control: 'boolean',
      description: 'Uncontrolled. Does not animate on first paint.',
    },
    lazy: {
      control: 'boolean',
      description: 'Draws the content only while it is open or closing. It loses its state on closing.',
    },
    open: {
      control: false,
      description: 'Controlled. Pass onOpenChange with it.',
    },
    children: { table: { disable: true } },
    onOpenChange: { table: { disable: true } },
  },

  render: (args) => {
    return <div className="bound"><Disclosure {...args} /></div>;
  },
} satisfies Meta<typeof Disclosure>;

export default meta;

export const Playground: Story = {};

export const OpenByDefault: Story = {
  args: { defaultOpen: true },
};

export const Controlled: Story = {
  args: { open: true },
  argTypes: { open: { control: 'boolean' } },
  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="bound">
        <Disclosure
          {...args}
          onOpenChange={(open) => {
            updateArgs({ open });
          }}
        />
      </div>
    );
  },
};

export const CustomMark: Story = {
  args: {
    mark: '+',
    markStatic: true,
  },
};

export const Lazy: Story = {
  args: {
    lazy: true,
    children: (
      <Stack gap="xs">
        <span>Every transcript under the workspace root, plus the session index beside it.</span>
        <span>The settings of the workspace, for the folders it leaves out.</span>
        <span>The list of projects, for the names the transcripts are shown under.</span>
      </Stack>
    ),
  },
};

export const LazyOpenByDefault: Story = {
  args: {
    ...Lazy.args,
    defaultOpen: true,
  },
};

// The way an app uses it when something else, like a selection, decides what is open.
export const LazyControlled: Story = {
  args: { ...Lazy.args },
  render: function Render(args) {
    const [open, setOpen] = useState(false);

    return (
      <div className="bound">
        <Disclosure
          {...args}
          open={open}
          onOpenChange={setOpen}
        />
      </div>
    );
  },
};

export const WithoutMeta: Story = {
  args: { meta: undefined },
};

export const Small: Story = {
  args: { size: 'sm' },
  render: (args) => {
    return (
      <Stack className="bound">
        <Disclosure {...args} meta={undefined} />
        <Disclosure {...args} />
      </Stack>
    );
  },
};

export const Stacked: Story = {
  render: (args) => {
    return (
      <Stack gap="xs" className="bound">
        <Disclosure {...args} />
        <Disclosure
          {...args}
          summary="What it never reads"
          meta="2 paths"
        >
          Anything inside node_modules, and any file the project marks private.
        </Disclosure>
        <Disclosure
          {...args}
          summary="What it writes"
          meta="1 path"
        >
          One index per workspace, beside the transcripts it describes.
        </Disclosure>
      </Stack>
    );
  },
};
