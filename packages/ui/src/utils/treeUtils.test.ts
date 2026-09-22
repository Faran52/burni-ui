import {
  describe,
  expect,
  it,
} from 'vitest';

import { flattenRows } from './treeUtils.ts';

interface Node {
  readonly id: string;
  readonly children?: readonly Node[] | undefined;
}

const tree: readonly Node[] = [
  {
    id: 'a',
    children: [{
      id: 'a1',
      children: [{ id: 'a1x' }],
    }],
  },
  { id: 'b' },
];

const flatten = (expanded: readonly string[]) => {
  return flattenRows<Node>({
    rows: tree,
    rowKey: (row) => {
      return row.id;
    },
    getChildren: (row) => {
      return row.children;
    },
    expanded: new Set(expanded),
  });
};

describe('flattenRows', () => {
  it('keeps a collapsed subtree in the list, because a row that never existed cannot animate open', () => {
    expect(flatten([]).map((row) => {
      return row.key;
    })).toStrictEqual(['a', 'a1', 'a1x', 'b']);
  });

  it('closes a grandchild with its grandparent, without the caller pruning the set', () => {
    const open = new Map(flatten(['a1']).map((row) => {
      return [row.key, row.open];
    }));

    expect(open.get('a1')).toBe(false);
    expect(open.get('a1x')).toBe(false);
  });

  it('opens a grandchild only when every ancestor above it is open', () => {
    const open = new Map(flatten(['a', 'a1']).map((row) => {
      return [row.key, row.open];
    }));

    expect(open.get('a1')).toBe(true);
    expect(open.get('a1x')).toBe(true);
  });
});
