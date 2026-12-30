import {
  Material,
  ScrollArea,
  TableOfContents,
  type TableOfContentsProps,
} from '@burni-ui/react';
import { type FC, useRef } from 'react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const ITEMS = [
  {
    value: 'install',
    label: 'Install',
    depth: 2,
  },
  {
    value: 'requirements',
    label: 'Requirements',
    depth: 3,
  },
  {
    value: 'first-run',
    label: 'Your first run',
    depth: 3,
  },
  {
    value: 'configure',
    label: 'Configure an agent',
    depth: 2,
  },
  {
    value: 'permissions',
    label: 'What an agent may read, write and run without asking you first',
    depth: 3,
  },
  {
    value: 'troubleshooting',
    label: 'Troubleshooting',
    depth: 2,
  },
];

const TEXT = 'An agent works in a folder of its own and shows what it changed before anything is kept.';

const PARAGRAPHS = [
  'first',
  'second',
  'third',
  'fourth',
];

const columns = {
  display: 'grid',
  gridTemplateColumns: '200px minmax(0, 1fr)',
  gap: 32,
  alignItems: 'start',
  maxWidth: 720,
};

const PINNED = {
  position: 'sticky',
  insetBlockStart: 16,
} as const;

const article = ITEMS
  .map((item) => {
    const Heading = item.depth === 2 ? 'h2' : 'h3';

    return (
      <section key={item.value}>
        <Heading id={item.value}>{item.label}</Heading>
        {PARAGRAPHS
          .map((paragraph) => {
            return <p key={paragraph}>{TEXT}</p>;
          })}
      </section>
    );
  });

const OnPage: FC<TableOfContentsProps> = (props) => {
  return (
    <div style={columns}>
      <div style={PINNED}>
        <TableOfContents {...props} />
      </div>
      <div>{article}</div>
    </div>
  );
};

const InBox: FC<TableOfContentsProps> = (props) => {
  const boxRef = useRef<HTMLDivElement>(null);

  return (
    <div style={columns}>
      <TableOfContents
        {...props}
        scrollEl={() => {
          return boxRef.current;
        }}
      />
      <ScrollArea
        label="Article"
        maxHeight="360px"
        viewportRef={boxRef}
      >
        {article}
      </ScrollArea>
    </div>
  );
};

const meta = {
  title: 'Navigation/TableOfContents',
  component: TableOfContents,
  args: {
    items: ITEMS,
    label: 'On this page',
  },
  argTypes: {
    scrollEl: { control: false },
  },
} satisfies Meta<typeof TableOfContents>;

export default meta;

export const Default: Story = {
  render: (args) => {
    return <OnPage {...args} />;
  },
};

export const ScrollingBox: Story = {
  render: (args) => {
    return <InBox {...args} />;
  },
};

export const RightToLeft: Story = {
  render: (args) => {
    return (
      <Material dir="rtl">
        <InBox {...args} />
      </Material>
    );
  },
};
