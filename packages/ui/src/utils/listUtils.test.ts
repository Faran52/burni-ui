import {
  describe,
  expect,
  it,
} from 'vitest';

import { groupBoundaries, groupRuns } from './listUtils.ts';

interface Row {
  readonly id: string;
  readonly group?: string | undefined;
}

const rows: readonly Row[] = [
  {
    id: 'a',
    group: 'one',
  },
  {
    id: 'b',
    group: 'one',
  },
  {
    id: 'c',
    group: 'two',
  },
  { id: 'd' },
  {
    id: 'e',
    group: 'one',
  },
];

describe('groupBoundaries', () => {
  it('starts a group at the first item carrying it, and again where it reappears', () => {
    const starts = groupBoundaries(rows)
      .filter((row) => {
        return row.startsGroup;
      });

    const startList = starts
      .map((row) => {
        return row.item.id;
      });

    expect(startList).toStrictEqual([
      'a',
      'c',
      'e',
    ]);
  });
});

describe('groupRuns', () => {
  it('keeps a run per stretch, so an ungrouped stretch is its own run', () => {
    const runSizes = groupRuns(rows)
      .map((run) => {
        const runSize = [run.group, run.items.length];

        return runSize;
      });

    expect(runSizes).toStrictEqual([

      ['one', 2],
      ['two', 1],
      [undefined, 1],
      ['one', 1],
    ]);
  });
});
