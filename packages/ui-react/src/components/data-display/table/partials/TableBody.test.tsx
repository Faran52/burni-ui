import {
  part,
  type StyleArg,
  tableStyles as styles,
  tableVars as vars,
  travel,
} from '@burni-ui/design';
import { collapse, stagger } from '@burni-ui/tokens';
import { render } from '@testing-library/react';
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  type Column,
  Table,
  type TableProps,
} from '../Table.tsx';

import type * as Design from '@burni-ui/design';
import type { ReactNode } from 'react';

interface Row {
  readonly id: string;
  readonly children?: readonly Row[] | undefined;
}

vi.mock('@burni-ui/design', async (importOriginal) => {
  const design = await importOriginal<typeof Design>();

  const still = {
    ...design,
    travel: vi.fn(),
  };

  return still;
});

const print = (row: Row): string => {
  return row.id;
};

const childrenOf = (row: Row): readonly Row[] | undefined => {
  return row.children;
};

const columns: readonly Column<Row>[] = [
  {
    key: 'name',
    header: 'Name',
    render: print,
  },
  {
    key: 'path',
    header: 'Path',
    render: print,
  },
];

const family = (id: string, size: number): Row => {
  const row = {
    id,
    children: Array.from({ length: size }, (_, index) => {
      const child = { id: `${id}-${String(index + 1)}` };

      return child;
    }),
  };

  return row;
};

const rows = [family('a', 3), family('b', 2)];

const tableWith = (props: Partial<TableProps<Row>>): ReactNode => {
  return (
    <Table
      columns={columns}
      rows={rows}
      rowKey={print}
      {...props}
    />
  );
};

const wears = (element: Element | null, ...worn: readonly StyleArg[]): boolean => {
  const names = part('', ...worn).className.split(' ');

  return names
    .every((name) => {
      return name === '' || element?.classList.contains(name) === true;
    });
};

const NAMES = {
  empty: 'burni-table__empty',
  firstLoad: 'burni-table__first-load',
} as const;

describe('TableBody', () => {
  it('dims its rows while a fetch is under way, and only then', () => {
    const { rerender } = render(tableWith({}));
    const body = document.querySelector('tbody.burni-table__body');
    const idle = wears(body, styles.busyBody);

    rerender(tableWith({ busy: true }));

    const busy = wears(body, styles.busyBody);

    expect(body).not.toBeNull();
    expect(idle).toBe(false);
    expect(busy).toBe(true);
  });

  it('gives a table with nothing in it, and one still on its way, each their own look', () => {
    const { rerender } = render(tableWith({
      rows: [],
      empty: 'No sessions',
    }));
    const empty = document.querySelector('tbody td');

    const emptyLook = {
      name: empty?.classList.contains(NAMES.empty),
      dressed: wears(empty, styles.empty),
      span: empty?.getAttribute('colspan'),
    };

    rerender(tableWith({
      rows: [],
      loading: 'Reading',
    }));

    const first = document.querySelector('tbody td');

    const firstLook = {
      name: first?.classList.contains(NAMES.firstLoad),
      dressed: wears(first, styles.firstLoad),
      asEmpty: wears(first, styles.empty),
    };

    expect(emptyLook).toEqual({
      name: true,
      dressed: true,
      span: '2',
    });

    expect(firstLook).toEqual({
      name: true,
      dressed: true,
      asEmpty: false,
    });
  });

  it('draws every row, with nothing standing in for any, where there is nowhere to scroll', () => {
    render(tableWith({ async: true }));

    const found = document.querySelectorAll('tbody tr');

    const drawn = Array.from(found)
      .map((row) => {
        return row.getAttribute('data-key');
      });

    expect(drawn).toEqual(['a', 'b']);
  });

  describe('a row opening', () => {
    beforeEach(() => {
      vi.mocked(travel)
        .mockClear();
    });

    const travels = (): readonly string[] => {
      const { calls } = vi.mocked(travel).mock;

      return calls
        .map(([row, { open, delay = 0 }]) => {
          return `${row?.dataset.key ?? 'nobody'} ${open ? 'opens' : 'folds'} @${String(delay / stagger)}`;
        });
    };

    const nested = (open: readonly string[], drawn: readonly Row[] = rows): ReactNode => {
      return tableWith({
        rows: drawn,
        getChildren: childrenOf,
        expanded: new Set(open),
      });
    };

    it('unfolds its children one after another, on the spring a fold has', () => {
      const { rerender } = render(nested([]));

      rerender(nested(['a']));

      const how = vi.mocked(travel).mock.lastCall?.[1];
      const moved = travels();

      expect(how).toMatchObject({
        reference: vars['--burni-row-open'],
        attribute: 'data-open',
        spring: collapse,
      });

      expect(moved).toEqual([
        'a-1 opens @0',
        'a-2 opens @1',
        'a-3 opens @2',
      ]);
    });

    it('folds them from the last one back', () => {
      const { rerender } = render(nested(['a']));

      rerender(nested([]));

      const moved = travels();

      expect(moved).toEqual([
        'a-3 folds @0',
        'a-2 folds @1',
        'a-1 folds @2',
      ]);
    });

    it('opens one list before it folds another', () => {
      const { rerender } = render(nested(['a']));

      rerender(nested(['b']));

      const moved = travels();

      expect(moved).toEqual([
        'b-1 opens @0',
        'b-2 opens @1',
        'a-3 folds @2',
        'a-2 folds @3',
        'a-1 folds @4',
      ]);
    });

    it('moves nothing when the table is first drawn open', () => {
      render(nested(['a']));

      expect(travel).not.toHaveBeenCalled();
    });

    it('leaves a row that was open alone when the rows are handed over again', () => {
      const { rerender } = render(nested(['a']));

      rerender(nested(['a'], [...rows]));

      expect(travel).not.toHaveBeenCalled();
    });

    it('unfolds a child that joins an open list, and no row at the top', () => {
      const { rerender } = render(nested(['a']));
      const joined = [
        family('a', 4),
        family('b', 3),
        family('c', 1),
      ];

      rerender(nested(['a'], joined));

      const moved = travels();

      expect(moved).toEqual(['a-4 opens @0']);
    });
  });
});
