import { Diff, type DiffHunk } from '@burni-ui/react';

const LOADING: DiffHunk = {
  file: 'src/session.ts',
  oldStart: 12,
  newStart: 12,
  lines: [
    '-// Reads one session.',
    '+// Reads one session, and checks it.',
    ' const load = async (path: string) => {',
    '-  return JSON.parse(await readFile(path));',
    '+  const file = await readFile(path, \'utf8\');',
    '+',
    '+  return parseSession(file);',
    ' };',
  ],
};

const MANIFEST: DiffHunk = {
  file: 'package.json',
  oldStart: 3,
  newStart: 3,
  lines: [
    '   "version": "1.4.0",',
    '-  "private": false,',
    '+  "private": true,',
  ],
};

const ONE = [LOADING];
const BOTH = [LOADING, MANIFEST];

// Give it the hunks of a patch. It colours each file by its name.
export const Basic = () => {
  return <Diff hunks={ONE} />;
};

// Each file has a box of its own, with how much changed in it.
export const Files = () => {
  return <Diff hunks={BOTH} />;
};
