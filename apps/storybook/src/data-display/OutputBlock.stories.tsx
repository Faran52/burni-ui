import {
  OutputBlock,
  Prose,
  proseElements,
} from '@burni-ui/react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const LOG = `Building @burni-ui/design
  31 stylesheets -> src/styles.ts
  11 icons -> src/components/internal/icons/iconRegistry.ts
dist/index.js     54.01 kB
dist/styles.css   47.82 kB
Build finished in 1.34s`;

const {
  code: Code,
  h1: First,
  li: Item,
  p: Text,
  strong: Strong,
  ul: Bullets,
} = proseElements;

const MARKDOWN = `# Findings

Two of the 31 stylesheets are **unused**.

- \`Legacy.css\` has no import left.
- \`Print.css\` is imported by a page that was removed.

Both can go without a change to what is drawn.`;

// Just past the 20,000 characters the block draws.
const OVER_LIMIT = 20_050;

const meta = {
  title: 'Data display/OutputBlock',
  component: OutputBlock,
  tags: ['autodocs'],

  args: {
    label: 'output',
    text: LOG,
    maxHeight: '20rem',
  },

  argTypes: {
    label: {
      control: 'text',
      description: 'Already in the reader language: "output", "stderr", "result".',
    },
    text: {
      control: 'text',
      description: 'What is counted and copied, and what is drawn where there are no children.',
    },
    children: {
      control: false,
      description: 'Drawn in place of the text, such as rendered Markdown. Never clipped.',
    },
    maxHeight: {
      control: 'text',
      description: 'The block scrolls, never the page.',
    },
    copyLabel: { control: 'text' },
    copiedLabel: { control: 'text' },
    formatLength: { table: { disable: true } },
    className: { table: { disable: true } },
  },
} satisfies Meta<typeof OutputBlock>;

export default meta;

export const Playground: Story = {
  render: (args) => {
    return <div className="bound"><OutputBlock {...args} /></div>;
  },
};

export const Bounded: Story = {
  args: {
    text: `${LOG}\n${LOG}\n${LOG}`,
    maxHeight: '8rem',
  },
  render: (args) => {
    return <div className="bound"><OutputBlock {...args} /></div>;
  },
};

export const Clipped: Story = {
  args: {
    label: 'stdout',
    text: 'x'.repeat(OVER_LIMIT),
  },
  render: (args) => {
    return <div className="bound"><OutputBlock {...args} /></div>;
  },
};

export const RenderedMarkdown: Story = {
  args: {
    label: 'result',
    text: MARKDOWN,
    maxHeight: '10rem',
    children: (
      <Prose>
        <First>Findings</First>
        <Text>
          Two of the 31 stylesheets are
          {' '}
          <Strong>unused</Strong>
          .
        </Text>
        <Bullets>
          <Item>
            <Code>Legacy.css</Code>
            {' '}
            has no import left.
          </Item>
          <Item>
            <Code>Print.css</Code>
            {' '}
            is imported by a page that was removed.
          </Item>
        </Bullets>
        <Text>Both can go without a change to what is drawn.</Text>
      </Prose>
    ),
  },
  render: (args) => {
    return <div className="bound"><OutputBlock {...args} /></div>;
  },
};

export const Translated: Story = {
  args: {
    label: 'Ausgabe',
    formatLength: (chars) => {
      return `${chars.toLocaleString('de-DE')} Zeichen`;
    },
  },
  render: (args) => {
    return <div className="bound"><OutputBlock {...args} /></div>;
  },
};
