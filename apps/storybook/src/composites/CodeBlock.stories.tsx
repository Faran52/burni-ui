import { CodeBlock, ToastProvider } from '@linteljs/design-react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const SOURCE = `export const toneOf = (state: State): Tone => {
  if (state === 'failed') {
    return 'error';
  }

  // A partial run is not a failure.
  return state === 'partial' ? 'warn' : 'success';
};`;

const SHELL = `#!/usr/bin/env bash
# Rebuild and serve the specimen.
if [ -z "$CI" ]; then
  pnpm --filter @linteljs/storybook dev --no-open
else
  echo "skipping on $CI"
fi`;

const JSON_SOURCE = `{
  "name": "@linteljs/design",
  "private": false,
  "sideEffects": ["*.css"],
  "version": 1
}`;

const PATCH = `diff --git a/Editable.tsx b/Editable.tsx
@@ -71,7 +71,7 @@
   selectOnFocus = true,
-  autoResize,
+  autoResize = true,
   edit,`;

const LINES = {
  signature: 2,
  body: 3,
  close: 4,
  added: 6,
  removed: 7,
};

const meta = {
  title: 'Composites/CodeBlock',
  component: CodeBlock,
  tags: ['autodocs'],
  decorators: [
    (Story) => {
      return (
        <ToastProvider>
          <div className="bound"><Story /></div>
        </ToastProvider>
      );
    },
  ],

  args: {
    code: SOURCE,
    language: 'typescript',
    lineNumbers: false,
  },

  argTypes: {
    code: { control: 'text' },
    language: {
      control: 'text',
      description: 'Any alias a fence carries: ts, sh, yml, json, diff. A language it does not know draws plain.',
    },
    maxHeight: {
      control: 'text',
      description: 'Unbounded by default: a program is read from the top, not scrolled.',
    },
    lineNumbers: { control: 'boolean' },
    highlightLines: {
      control: 'object',
      description: 'One-based, like the numbers in the gutter.',
    },
    addedLines: { control: 'object' },
    removedLines: { control: 'object' },
    copyLabel: { control: 'text' },
    copiedLabel: {
      control: 'text',
      description: 'The accessible name once copied, and the text of the success toast.',
    },
    className: { table: { disable: true } },
  },
} satisfies Meta<typeof CodeBlock>;

export default meta;

export const Playground: Story = {};

export const Uncaptioned: Story = {
  args: { language: undefined },
};

export const LineNumbers: Story = {
  args: { lineNumbers: true },
};

export const HighlightedLines: Story = {
  args: {
    lineNumbers: true,
    highlightLines: [
      LINES.signature,
      LINES.body,
      LINES.close,
    ],
  },
};

export const AddedAndRemoved: Story = {
  args: {
    lineNumbers: true,
    addedLines: [LINES.added],
    removedLines: [LINES.removed],
  },
};

export const Patch: Story = {
  args: {
    code: PATCH,
    language: 'diff',
  },
};

export const Shell: Story = {
  args: {
    code: SHELL,
    language: 'bash',
  },
};

export const Json: Story = {
  args: {
    code: JSON_SOURCE,
    language: 'json',
    lineNumbers: true,
  },
};

export const Bounded: Story = {
  args: {
    code: `${SOURCE}\n\n${SOURCE}`,
    maxHeight: '9rem',
    lineNumbers: true,
  },
};
