import {
  part,
  type StyleArg,
  tableStyles as styles,
} from '@burni-ui/design';
import {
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

import { Material } from '../../../layout/material/Material.tsx';
import {
  type Column,
  Table,
  type TableProps,
} from '../Table.tsx';

import type { ReactNode } from 'react';

interface Row {
  readonly id: string;
  readonly children?: readonly Row[] | undefined;
}

const rows: readonly Row[] = [
  {
    id: 'parent',
    children: [{ id: 'child' }],
  },
  { id: 'single' },
];

const print = (row: Row): string => {
  return row.id;
};

const columns: readonly Column<Row>[] = [
  {
    key: 'name',
    header: 'Name',
    frozen: true,
    render: print,
  },
  {
    key: 'path',
    header: 'Path',
    variant: 'literal',
    render: print,
  },
  {
    key: 'turns',
    header: 'Turns',
    align: 'end',
    variant: 'figure',
    render: print,
  },
];

const childrenOf = (row: Row): readonly Row[] | undefined => {
  return row.children;
};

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

const wears = (element: Element | undefined, ...worn: readonly StyleArg[]): boolean => {
  const names = part('', ...worn).className.split(' ');

  return names
    .every((name) => {
      return name === '' || element?.classList.contains(name) === true;
    });
};

const rowOf = (key: string): Element => {
  const row = document.querySelector(`[data-key="${key}"]`);

  invariant(row !== null, 'The table drew no such row.');

  return row;
};

const cellsWear = (key: string, ...worn: readonly StyleArg[]): readonly boolean[] => {
  return Array.from(rowOf(key).children)
    .map((cell) => {
      return wears(cell, ...worn);
    });
};

const FIRST_ONLY = [
  true,
  false,
  false,
];

const LAST_ONLY = [
  false,
  false,
  true,
];

const NO_CELL = [
  false,
  false,
  false,
];

const EVERY_CELL = [
  true,
  true,
  true,
];

describe('TableRow', () => {
  it('rounds a hovered row at its two ends and nowhere between', () => {
    render(tableWith({}));

    const start = cellsWear('single', styles.cellFirst);
    const end = cellsWear('single', styles.cellLast);

    expect(start).toEqual(FIRST_ONLY);
    expect(end).toEqual(LAST_ONLY);
  });

  it('rules off every row but the last, which has nothing under it', () => {
    render(tableWith({}));

    const between = cellsWear('parent', styles.cellNoBorder);
    const last = cellsWear('single', styles.cellNoBorder);

    expect(between).toEqual(NO_CELL);
    expect(last).toEqual(EVERY_CELL);
  });

  it('marks the first cell as what the row is about', () => {
    render(tableWith({}));

    const named = Array.from(rowOf('single').children)
      .map((cell) => {
        return cell.classList.contains('burni-table__cell') && cell.classList.contains('burni-table__subject');
      });
    const strong = cellsWear('single', styles.subject);

    expect(named).toEqual(FIRST_ONLY);
    expect(strong).toEqual(FIRST_ONLY);
  });

  it('sets a figure and a literal in their own type, and plain words in neither', () => {
    render(tableWith({}));

    const figures = cellsWear('single', styles.figure);
    const literals = cellsWear('single', styles.literal);

    expect(figures).toEqual(LAST_ONLY);

    expect(literals).toEqual([
      false,
      true,
      true,
    ]);
  });

  it('keeps figures in the quiet colour in a nested row too', () => {
    render(tableWith({ getChildren: childrenOf }));

    const figures = cellsWear('parent', styles.figure);
    const names = cellsWear('child', styles.subject, styles.subjectNested);
    const parentName = cellsWear('parent', styles.subject);
    const childName = cellsWear('child', styles.subject);

    expect(figures).toEqual(LAST_ONLY);
    expect(names).toEqual(FIRST_ONLY);
    expect(parentName).toEqual(FIRST_ONLY);
    expect(childName).toEqual(NO_CELL);
  });

  it('lines a cell up with the end its column asked for', () => {
    render(tableWith({}));

    const ended = cellsWear('single', styles.alignEnd);

    expect(ended).toEqual(LAST_ONLY);
  });

  it('holds a frozen column in place, and only that one', () => {
    render(tableWith({}));

    const frozen = cellsWear('single', styles.frozenCell);

    expect(frozen).toEqual(FIRST_ONLY);
  });

  it('cuts a long cell short only where the columns have set widths', () => {
    const { rerender } = render(tableWith({ layout: 'fixed' }));
    const fixed = cellsWear('single', styles.fixedCell);

    rerender(tableWith({}));

    const auto = cellsWear('single', styles.fixedCell);

    expect(fixed).toEqual(EVERY_CELL);
    expect(auto).toEqual(NO_CELL);
  });

  it('gives a child row a box that can fold, which a row at the top has no use for', () => {
    render(tableWith({ getChildren: childrenOf }));

    const folding = ['parent', 'child']
      .map((key) => {
        const row = rowOf(key);

        const parts = {
          row: wears(row, styles.openable),
          cells: cellsWear(key, styles.childCell),
          boxes: row.querySelectorAll('td > .burni-table__box').length,
        };

        return parts;
      });

    expect(folding).toEqual([
      {
        row: false,
        cells: NO_CELL,
        boxes: 0,
      },
      {
        row: true,
        cells: EVERY_CELL,
        boxes: 3,
      },
    ]);
  });

  it('numbers each row after the ones on the pages before it', () => {
    render(tableWith({
      paging: 'pages',
      page: 3,
      pageSize: 2,
      count: 6,
    }));

    const numbers = ['parent', 'single']
      .map((key) => {
        return rowOf(key).getAttribute('aria-rowindex');
      });

    expect(numbers).toEqual(['6', '7']);
  });

  it('carries the class a caller styles a row by', () => {
    render(tableWith({}));

    const drawn = document.querySelectorAll('tbody > tr.burni-table__row');

    expect(drawn).toHaveLength(2);
  });

  describe('a row that comes later', () => {
    const added = [...rows, { id: 'late' }];

    const entering = (...keys: readonly string[]): readonly boolean[] => {
      return keys
        .map((key) => {
          const row = rowOf(key);

          return wears(row, styles.rowEnter);
        });
    };

    it('fades in, where the ones drawn with the table do not', () => {
      const { rerender } = render(tableWith({}));

      rerender(tableWith({ rows: added }));

      const faded = entering('parent', 'single', 'late');

      expect(faded).toEqual(LAST_ONLY);
    });

    it('unfolds instead of fading when it is a child', () => {
      const { rerender } = render(tableWith({ getChildren: childrenOf }));
      const grown: readonly Row[] = [
        {
          id: 'parent',
          children: [{ id: 'child' }, { id: 'second' }],
        },
        { id: 'late' },
      ];

      rerender(tableWith({
        rows: grown,
        getChildren: childrenOf,
      }));

      const faded = entering('child', 'second', 'late');

      expect(faded).toEqual(LAST_ONLY);
    });
  });

  describe('the twisty', () => {
    const twistyIn = (key: string): HTMLElement => {
      const twisty = rowOf(key).querySelector<HTMLElement>('td:first-child .burni-table__twisty');

      invariant(twisty !== null, 'The first cell holds no twisty.');

      return twisty;
    };

    it('sits in the first cell alone', () => {
      render(tableWith({ getChildren: childrenOf }));

      const inParent = rowOf('parent').querySelectorAll('.burni-table__twisty');
      const first = twistyIn('parent');

      expect(inParent).toHaveLength(1);
      expect(inParent[0]).toBe(first);
    });

    it('holds its space in a row with nothing to open, out of sight and out of the tab order', () => {
      render(tableWith({ getChildren: childrenOf }));

      const leaf = twistyIn('single');
      const parent = twistyIn('parent');
      const leafHidden = wears(leaf, styles.twistyLeaf);
      const parentHidden = wears(parent, styles.twistyLeaf);
      const parentTab = parent.getAttribute('tabindex');

      expect(leaf.tabIndex).toBe(-1);
      expect(leafHidden).toBe(true);
      expect(parentTab).toBeNull();
      expect(parentHidden).toBe(false);
    });

    it('turns the other way where text runs from the right', () => {
      const { rerender } = render(tableWith({ getChildren: childrenOf }));
      const leftToRight = wears(twistyIn('parent'), styles.twistyRtl);
      const table = tableWith({ getChildren: childrenOf });

      rerender(<Material dir="rtl">{table}</Material>);

      const rightToLeft = wears(twistyIn('parent'), styles.twistyRtl);

      expect(leftToRight).toBe(false);
      expect(rightToLeft).toBe(true);
    });

    it('throws nothing when it is pressed and nobody listens', () => {
      const onError = vi.fn();

      globalThis.addEventListener('error', onError);
      render(tableWith({ getChildren: childrenOf }));
      fireEvent.click(screen.getByRole('button', { name: 'Show rows' }));
      globalThis.removeEventListener('error', onError);

      expect(onError).not.toHaveBeenCalled();
    });
  });
});
