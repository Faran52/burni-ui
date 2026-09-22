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
    const starts = groupBoundaries(rows).filter((row) => {
      return row.startsGroup;
    });

    expect(starts.map((row) => {
      return row.item.id;
    })).toStrictEqual(['a', 'c', 'e']);
  });
});

describe('groupRuns', () => {
  it('keeps a run per stretch, so an ungrouped stretch is its own run', () => {
    expect(groupRuns(rows).map((run) => {
      return [run.group, run.items.length];
    })).toStrictEqual([['one', 2], ['two', 1], [undefined, 1], ['one', 1]]);
  });
});
