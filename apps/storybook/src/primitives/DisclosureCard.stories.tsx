import { DisclosureCard, Stack } from '@linteljs/design-react';
import { useArgs } from 'storybook/preview-api';

import { Mark } from '../partials/Mark.tsx';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const TONES = [
  'neutral',
  'warn',
  'error',
] as const;

const meta = {
  title: 'Primitives/DisclosureCard',
  component: DisclosureCard,
  tags: ['autodocs'],

  args: {
    summary: 'Tool execution',
    meta: 'git status',
    children: 'On branch main. Your branch is up to date with origin/main.',
    tone: 'neutral',
    orientation: 'vertical',
    defaultOpen: false,
  },

  argTypes: {
    summary: { control: 'text' },
    meta: { control: 'text' },
    tone: {
      control: 'inline-radio',
      options: TONES,
      description: 'Neutral takes no colour. There is deliberately no success tone.',
    },
    orientation: {
      control: 'inline-radio',
      options: ['vertical', 'horizontal'],
      description: 'Decided by what it sits in, not by taste.',
    },
    defaultOpen: {
      control: 'boolean',
      description: 'How a failure opens itself. Does not animate on first paint.',
    },
    open: {
      control: false,
      description: 'Controlled. Pass onOpenChange with it.',
    },
    icon: { table: { disable: true } },
    children: { table: { disable: true } },
    onOpenChange: { table: { disable: true } },
  },

  render: (args) => {
    return <div className="bound"><DisclosureCard {...args} /></div>;
  },
} satisfies Meta<typeof DisclosureCard>;

export default meta;

export const Playground: Story = {};

// The mocks' run: a glyph on every record, so the one gone wrong is found by its colour.
export const Tones: Story = {
  render: () => {
    return (
      <Stack gap="sm" className="bound">
        <DisclosureCard
          icon={<Mark name="file" />}
          summary={(
            <>
              Read
              {' '}
              <code>src/components/ui/table/Table.tsx</code>
            </>
          )}
          meta="299 lines"
        >
          Returned the whole file. Nothing was truncated, so the line count is the file.
        </DisclosureCard>
        <DisclosureCard
          icon={<Mark name="terminal" />}
          summary={<code>pnpm check</code>}
          meta="41.2s"
        >
          lint, lint:css, typecheck, test:coverage and build. All passed.
        </DisclosureCard>
        <DisclosureCard
          tone="error"
          icon={<Mark name="error" />}
          summary={(
            <>
              Write
              {' '}
              <code>dist/tokens.css</code>
            </>
          )}
          meta="EACCES"
        >
          The folder is read only. Nothing was written, so the previous build is still valid.
        </DisclosureCard>
        <DisclosureCard
          tone="warn"
          icon={<Mark name="warn" />}
          summary="Index 1,284 sessions"
          meta="44 skipped"
        >
          44 files could not be parsed and were counted rather than dropped silently.
        </DisclosureCard>
      </Stack>
    );
  },
};

export const Horizontal: Story = {
  args: { orientation: 'horizontal' },
};

export const WithIcon: Story = {
  args: {
    icon: <Mark name="folder" />,
    tone: 'warn',
  },
};

export const OpenByDefault: Story = {
  args: {
    tone: 'error',
    summary: 'Export failed',
    meta: 'ENOSPC',
    defaultOpen: true,
    children: 'The disk is full. 412 of 1,284 transcripts were written before it stopped.',
  },
};

export const Controlled: Story = {
  args: { open: true },
  argTypes: { open: { control: 'boolean' } },
  render: function Render(args) {
    const [, updateArgs] = useArgs();

    return (
      <div className="bound">
        <DisclosureCard
          {...args}
          onOpenChange={(open) => {
            updateArgs({ open });
          }}
        />
      </div>
    );
  },
};
