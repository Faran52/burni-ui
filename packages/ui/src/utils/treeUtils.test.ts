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
    const emptyKeys = flatten([])
      .map((row) => {
        return row.key;
      });

    expect(emptyKeys).toStrictEqual([
      'a',
      'a1',
      'a1x',
      'b',
    ]);
  });

  it('closes a grandchild with its grandparent, without the caller pruning the set', () => {
    const open = new Map(flatten(['a1'])
      .map((row) => {
        const keyAndOpen: [string, boolean] = [row.key, row.open];

        return keyAndOpen;
      }));

    const openA1 = open.get('a1');

    expect(openA1).toBe(false);

    const openA1x = open.get('a1x');

    expect(openA1x).toBe(false);
  });

  it('opens a grandchild only when every ancestor above it is open', () => {
    const open = new Map(flatten(['a', 'a1'])
      .map((row) => {
        const keyAndOpen: [string, boolean] = [row.key, row.open];

        return keyAndOpen;
      }));

    const openA1 = open.get('a1');

    expect(openA1).toBe(true);

    const openA1x = open.get('a1x');

    expect(openA1x).toBe(true);
  });

  it('counts how deep each row sits, and says which rows have rows of their own', () => {
    const childless: Node = {
      id: 'c',
      children: [],
    };
    const withChildless = [...tree, childless];
    const rows = flattenRows<Node>({
      rows: withChildless,
      rowKey: (row) => {
        return row.id;
      },
      getChildren: (row) => {
        return row.children;
      },
      expanded: new Set(),
    });
    const placed = rows
      .map(({
        key,
        depth,
        hasChildren,
      }) => {
        const place = [
          key,
          depth,
          hasChildren,
        ];

        return place;
      });

    expect(placed).toEqual([
      [
        'a',
        0,
        true,
      ],
      [
        'a1',
        1,
        true,
      ],
      [
        'a1x',
        2,
        false,
      ],
      [
        'b',
        0,
        false,
      ],
      [
        'c',
        0,
        false,
      ],
    ]);
  });
});
