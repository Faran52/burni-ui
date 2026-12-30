import { Diff } from '@burni-ui/react';

import type { Meta, StoryObj } from '@storybook/react-vite';

type Story = StoryObj<typeof meta>;

const SESSION = {
  file: 'src/services/session.ts',
  oldStart: 12,
  newStart: 12,
  lines: [
    ' export const loadSession = async (id: string) => {',
    '-  const file = await readFile(`${ROOT}/${id}.json`, \'utf8\');',
    '-  return JSON.parse(file);',
    '+  const path = join(ROOT, `${id}.json`);',
    '+  const file = await readFile(path, \'utf8\');',
    '+',
    '+  return parseSession(file);',
    ' };',
  ],
};

const SORTED = {
  file: 'src/services/session.ts',
  oldStart: 48,
  newStart: 50,
  lines: [
    '-// Oldest first.',
    '+// Newest first, as the list draws them.',
    '-sessions.sort((a, b) => a.date - b.date);',
    '+sessions.sort((a, b) => b.date - a.date);',
    ' ',
    ' return sessions;',
  ],
};

const MANIFEST = {
  file: 'package.json',
  oldStart: 3,
  newStart: 3,
  lines: [
    '   "version": "1.4.0",',
    '-  "private": false,',
    '+  "private": true,',
    '   "type": "module",',
  ],
};

const UNNAMED = {
  oldStart: 1,
  newStart: 1,
  lines: [
    '-Sessions load on start.',
    '+Sessions load when you open them.',
    '\\ No newline at end of file',
  ],
};

const TIMES = 16;

const LONG = {
  file: 'src/a/folder/with/a/name/that/goes/on/and/on/for/longer/than/the/box/is/wide/session.config.ts',
  oldStart: 1,
  newStart: 1,
  lines: [`+export const words = '${'a long line '.repeat(TIMES)}';`],
};

const meta = {
  title: 'Data display/Diff',
  component: Diff,
  tags: ['autodocs'],
  args: { hunks: [SESSION, SORTED] },

  argTypes: {
    hunks: {
      control: 'object',
      description: 'As a unified diff writes them. Hunks of one file are drawn together.',
    },
    language: {
      control: 'text',
      description: 'Any alias a fence carries. Read from the name of each file when left out.',
    },
    className: { table: { disable: true } },
  },
} satisfies Meta<typeof Diff>;

export default meta;

export const Playground: Story = {};

export const SeveralFiles: Story = {
  args: {
    hunks: [
      SESSION,
      SORTED,
      MANIFEST,
    ],
  },
};

export const Unnamed: Story = {
  args: { hunks: [UNNAMED] },
};

export const LongLines: Story = {
  args: { hunks: [LONG] },
};
