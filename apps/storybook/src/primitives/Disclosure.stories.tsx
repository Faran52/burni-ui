import { Disclosure, Stack } from '@linteljs/design-react';
import { useArgs } from 'storybook/preview-api';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const meta = {
  title: 'Primitives/Disclosure',
  component: Disclosure,
  tags: ['autodocs'],

  args: {
    summary: 'What the indexer reads',
    children: 'Every transcript under the workspace root, plus the session index beside it.',
    meta: '4 paths',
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

export const WithoutMeta: Story = {
  args: { meta: undefined },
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
