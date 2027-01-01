import {
  part,
  type StyleArg,
  tableStyles as styles,
} from '@burni-ui/design';
import {
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { invariant } from 'es-toolkit';
import {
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

interface Row {
  readonly id: string;
}

const print = (row: Row): string => {
  return row.id;
};

const rows: readonly Row[] = [{ id: 'one' }];

const columns: readonly Column<Row>[] = [
  {
    key: 'name',
    header: 'Name',
    sortable: true,
    frozen: true,
    resizable: true,
    width: '12rem',
    render: print,
  },
  {
    key: 'model',
    header: 'Model',
    sortable: true,
    resizable: true,
    render: print,
  },
  {
    key: 'cost',
    header: 'Cost',
    render: print,
  },
  {
    key: 'turns',
    header: 'Turns',
    align: 'end',
    sortable: true,
    resizable: true,
    render: print,
  },
];

const wears = (element: Element | null, ...worn: readonly StyleArg[]): boolean => {
  const names = part('', ...worn).className.split(' ');

  return names
    .every((name) => {
      return name === '' || element?.classList.contains(name) === true;
    });
};

const draw = (props: Partial<TableProps<Row>>): void => {
  cleanup();

  render(
    <Table
      columns={columns}
      rows={rows}
      rowKey={print}
      {...props}
    />,
  );
};

const head = (name: string): HTMLElement => {
  return screen.getByRole('columnheader', { name: new RegExp(name) });
};

const headsWear = (...worn: readonly StyleArg[]): readonly (string | null)[] => {
  const worePart = screen.getAllByRole('columnheader')
    .filter((cell) => {
      return wears(cell, ...worn);
    });

  return worePart
    .map((cell) => {
      return cell.firstChild?.textContent ?? null;
    });
};

const EVERY_HEAD = [
  'Name',
  'Model',
  'Cost',
  'Turns',
];

describe('TableHead', () => {
  it('carries the class a caller styles a head by', () => {
    draw({});

    const named = document.querySelectorAll('th.burni-table__head-cell');

    expect(named).toHaveLength(4);
  });

  it('follows the rows down only in a table that scrolls', () => {
    draw({});

    const still = headsWear(styles.headCellSticky);

    draw({ maxHeight: '10rem' });

    const sticky = headsWear(styles.headCellSticky);

    expect(still).toEqual([]);

    expect(sticky).toEqual([
      'Model',
      'Cost',
      'Turns',
    ]);
  });

  it('lifts a frozen head over the cells that pass under it both ways', () => {
    draw({});

    const frozen = headsWear(styles.frozenCell, styles.frozenHeadZIndex);

    expect(frozen).toEqual(['Name']);
  });

  it('cuts a long head short only where the columns have set widths', () => {
    draw({});

    const auto = headsWear(styles.fixedCell);

    draw({ layout: 'fixed' });

    const fixed = headsWear(styles.fixedCell);

    expect(auto).toEqual([]);
    expect(fixed).toEqual(EVERY_HEAD);
  });

  it('stands over its figures, at the end its column asked for', () => {
    draw({ onSort: vi.fn() });

    const ended = headsWear(styles.alignEnd);
    const found = document.querySelectorAll('.burni-table__sort');

    const turnedRound = Array.from(found)
      .map((button) => {
        return wears(button, styles.sortButtonEnd);
      });

    expect(ended).toEqual(['Turns']);

    expect(turnedRound).toEqual([
      false,
      false,
      true,
    ]);
  });

  it('takes the width its column was given', () => {
    draw({ layout: 'fixed' });

    const { width } = head('Name').style;

    expect(width).toBe('12rem');
  });

  it('lights the sorted head and points its arrow the way it sorts', () => {
    const arrows = (): readonly (readonly boolean[])[] => {
      const found = document.querySelectorAll('.burni-table__sort-icon');

      return Array.from(found)
        .map((icon) => {
          const look = [
            wears(icon, styles.sortIconActive),
            wears(icon, styles.sortIconDescending),
          ];

          return look;
        });
    };

    draw({
      onSort: vi.fn(),
      sort: {
        key: 'model',
        direction: 'ascending',
      },
    });

    const lit = headsWear(styles.headCellSorted);
    const ascending = arrows();

    draw({
      onSort: vi.fn(),
      sort: {
        key: 'model',
        direction: 'descending',
      },
    });

    const descending = arrows();

    expect(lit).toEqual(['Model']);

    expect(ascending).toEqual([
      [false, false],
      [true, false],
      [false, false],
    ]);

    expect(descending).toEqual([
      [false, false],
      [true, true],
      [false, false],
    ]);
  });

  describe('the resize handle', () => {
    const resizedHeads = (): readonly (string | null | undefined)[] => {
      const found = document.querySelectorAll('.burni-table__resize');

      return Array.from(found)
        .map((handle) => {
          return handle.closest('th')?.firstChild?.textContent;
        });
    };

    it('is drawn for a column that can be resized and has one after it to trade with', () => {
      draw({ onColumnResize: vi.fn() });

      const handles = resizedHeads();

      expect(handles).toEqual(['Name', 'Model']);
    });

    it('stays lit while its own column is held, and the others stay dark', () => {
      draw({ onColumnResize: vi.fn() });

      const look = (): readonly (readonly (boolean | string | null)[])[] => {
        const found = document.querySelectorAll('.burni-table__resize');

        return Array.from(found)
          .map((handle) => {
            const parts = [handle.getAttribute('data-active'), wears(handle, styles.resizeLit)];

            return parts;
          });
      };

      const before = look();
      const [, second] = document.querySelectorAll('.burni-table__resize');

      invariant(second !== undefined, 'The second column has no handle.');
      fireEvent.pointerDown(second, { clientX: 100 });

      const held = look();

      expect(before).toEqual([
        [null, false],
        [null, false],
      ]);

      expect(held).toEqual([
        [null, false],
        ['', true],
      ]);
    });
  });

  describe('the busy mark', () => {
    const marked = (props: Partial<TableProps<Row>>): readonly (string | null | undefined)[] => {
      draw(props);

      const found = document.querySelectorAll('.burni-table__loading');

      return Array.from(found)
        .map((mark) => {
          const where = `${mark.closest('th')?.firstChild?.textContent ?? ''}: ${mark.textContent}`;

          return where;
        });
    };

    it('stands in the last head alone, with the words it was given', () => {
      const busy = marked({
        busy: true,
        busyLabel: 'Sorting',
      });

      expect(busy).toEqual(['Turns: Sorting']);
    });

    it('is not drawn while nothing is being fetched, or with nothing to say', () => {
      const idle = marked({ busyLabel: 'Sorting' });
      const wordless = marked({ busy: true });

      expect(idle).toEqual([]);
      expect(wordless).toEqual([]);
    });
  });
});
