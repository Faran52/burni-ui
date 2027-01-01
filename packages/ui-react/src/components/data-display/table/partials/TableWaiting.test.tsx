import {
  part,
  type StyleArg,
  tableStyles as styles,
} from '@burni-ui/design';
import {
  act,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { invariant } from 'es-toolkit';
import {
  afterEach,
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

import type { ReactNode } from 'react';

interface Row {
  readonly id: string;
}

const ROW_HEIGHT = 37;
const TALL_ROW = 137;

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
    key: 'turns',
    header: 'Turns',
    align: 'end',
    render: print,
  },
];

const rowsTo = (size: number): readonly Row[] => {
  return Array.from({ length: size }, (_, index) => {
    const row = { id: `row-${String(index)}` };

    return row;
  });
};

const held = rowsTo(3);
const many = rowsTo(100);

const windowed = (props: Partial<TableProps<Row>>): ReactNode => {
  return (
    <Table
      columns={columns}
      rows={held}
      rowKey={print}
      maxHeight="370px"
      async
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

const attributes = (selector: string, name: string): readonly (string | null)[] => {
  const found = document.querySelectorAll(selector);

  return Array.from(found)
    .map((element) => {
      return element.getAttribute(name);
    });
};

const scroller = (): Element => {
  const element = document.querySelector('.burni-table__scroll');

  invariant(element !== null, 'The table has no scroller.');

  return element;
};

const scrollTo = (top: number): void => {
  const element = scroller();

  element.scrollTop = top;
  fireEvent.scroll(element);
};

const spacerHeight = (side: string): number => {
  const spacer = document.querySelector<HTMLElement>(`[data-side="${side}"]`);

  const [, pixels] = spacer
    ?.getAttribute('style')
    ?.split(':') ?? [];

  return Number.parseFloat(pixels ?? '0');
};

describe('a table that draws only the rows in view', () => {
  let tallRow: string | undefined;

  // happy-dom lays nothing out, so each element is given the height it would have.
  beforeEach(() => {
    tallRow = undefined;

    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get')
      .mockReturnValue(370);

    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get')
      .mockImplementation(function height(this: HTMLElement) {
        return this.dataset.index !== undefined && this.dataset.index === tallRow ? TALL_ROW : ROW_HEIGHT;
      });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('holds the height of the rows it leaves out, on whichever side they are', () => {
    render(windowed({ rows: many }));

    const atTop = attributes('tbody tr[data-index]', 'data-index');
    const sidesAtTop = attributes('[data-side]', 'data-side');
    const belowTop = spacerHeight('after');

    scrollTo(1850);

    const inside = attributes('tbody tr[data-index]', 'data-index')
      .map(Number);
    const sidesInside = attributes('[data-side]', 'data-side');
    const above = spacerHeight('before');
    const below = spacerHeight('after');
    const spans = attributes('.burni-table__spacer', 'colspan');

    scrollTo(3700);

    const sidesAtEnd = attributes('[data-side]', 'data-side');

    expect(atTop.length).toBeLessThan(30);
    expect(sidesAtTop).toEqual(['after']);
    expect(belowTop).toBe((100 - atTop.length) * ROW_HEIGHT);
    expect(inside).toContain(50);
    expect(inside).not.toContain(0);
    expect(above).toBe((inside[0] ?? 0) * ROW_HEIGHT);
    expect(below).toBe((99 - (inside.at(-1) ?? 0)) * ROW_HEIGHT);
    expect(sidesInside).toEqual(['before', 'after']);
    expect(spans).toEqual(['2', '2']);
    expect(sidesAtEnd).toEqual(['before']);
  });

  it('tells the caller which rows are in view, each time they change', () => {
    const onRangeChange = vi.fn();

    render(windowed({
      rows: many,
      onRangeChange,
    }));

    const first = onRangeChange.mock.lastCall;

    scrollTo(1850);

    const indexes = attributes('tbody tr[data-index]', 'data-index')
      .map(Number);

    const last = {
      start: indexes[0],
      end: indexes.at(-1),
    };

    expect(first).toEqual([{
      start: 0,
      end: expect.any(Number) as number,
    }]);

    expect(onRangeChange).toHaveBeenLastCalledWith(last);
  });

  it('draws rows scrolled into view as they are, with no fade', () => {
    const { rerender } = render(windowed({ rows: many }));

    rerender(windowed({ rows: [...many] }));
    scrollTo(1850);

    const found = document.querySelectorAll('tbody tr[data-index]');

    const fading = Array.from(found)
      .filter((row) => {
        return wears(row, styles.rowEnter);
      });

    expect(fading).toEqual([]);
  });

  it('draws them all for a caller that asked for no window', () => {
    const onRangeChange = vi.fn();

    render(windowed({
      rows: many,
      async: undefined,
      onRangeChange,
    }));

    const drawn = document.querySelectorAll('tbody tr');

    expect(drawn).toHaveLength(100);
    expect(onRangeChange).not.toHaveBeenCalled();
  });

  it('windows an infinite table without being asked twice, and no paged one', () => {
    const { rerender } = render(windowed({
      rows: many,
      async: undefined,
      paging: 'infinite',
    }));
    const infinite = document.querySelectorAll('tbody tr[data-index]').length;

    rerender(windowed({
      rows: many,
      async: undefined,
      paging: 'pages',
    }));

    const paged = document.querySelectorAll('tbody tr[data-index]').length;

    expect(infinite).toBeLessThan(30);
    expect(paged).toBe(100);
  });

  it('starts to window once it is given somewhere to scroll', () => {
    const { rerender } = render(windowed({
      rows: many,
      maxHeight: undefined,
    }));
    const unbounded = document.querySelectorAll('tbody tr[data-index]').length;

    rerender(windowed({ rows: many }));

    const bounded = document.querySelectorAll('tbody tr[data-index]').length;

    scrollTo(1850);

    const followed = attributes('tbody tr[data-index]', 'data-index');

    expect(unbounded).toBe(100);
    expect(bounded).toBeLessThan(30);
    expect(followed).toContain('50');
  });

  it('works without a caller that listens for the range', () => {
    const draw = (): void => {
      render(windowed({}));
    };

    expect(draw).not.toThrow();
  });

  it('follows the rows it is handed when they change', () => {
    const { rerender } = render(windowed({}));

    rerender(windowed({ rows: rowsTo(8) }));

    const keys = attributes('tbody tr[data-index]', 'data-key');
    const last = screen.getByRole('table').getAttribute('aria-rowcount');

    expect(keys).toHaveLength(8);
    expect(last).toBe('9');
  });

  describe('rows it was told of and not handed', () => {
    it('hold their place, each numbered where it will stand', () => {
      render(windowed({ count: 6 }));

      const indexes = attributes('tbody tr.burni-table__row[data-pending=""]', 'data-index');
      const numbers = attributes('[data-pending]', 'aria-rowindex');
      const loaders = attributes('tr[data-loading]', 'data-index');

      expect(indexes).toEqual([
        '3',
        '4',
        '5',
      ]);

      expect(numbers).toEqual([
        '5',
        '6',
        '7',
      ]);

      expect(loaders).toEqual([]);
    });

    it('stand in every column the way its cells will', () => {
      const looks = (): readonly unknown[] => {
        const found = document.querySelectorAll('[data-pending] > td.burni-table__cell');

        return Array.from(found)
          .map((cell) => {
            const bar = cell.querySelector('.burni-table__pending') ?? undefined;

            const look = {
              frozen: wears(cell, styles.frozenCell),
              cut: wears(cell, styles.fixedCell),
              ended: bar !== undefined && wears(bar, styles.pendingEnd),
            };

            return look;
          });
      };

      const { rerender } = render(windowed({ count: 4 }));
      const auto = looks();

      rerender(windowed({
        count: 4,
        layout: 'fixed',
      }));

      const fixed = looks();

      expect(auto).toEqual([
        {
          frozen: true,
          cut: false,
          ended: false,
        },
        {
          frozen: false,
          cut: false,
          ended: true,
        },
      ]);

      expect(fixed).toEqual([
        {
          frozen: true,
          cut: true,
          ended: false,
        },
        {
          frozen: false,
          cut: true,
          ended: true,
        },
      ]);
    });

    it('keep their own place on the page when the one before them arrives', () => {
      const { rerender } = render(windowed({ count: 6 }));
      const before = document.querySelector('[data-pending][data-index="4"]');

      rerender(windowed({
        rows: rowsTo(4),
        count: 6,
      }));

      const after = document.querySelector('[data-pending][data-index="4"]');

      expect(before).not.toBeNull();
      expect(after).toBe(before);
    });

    it('are each as tall as they were measured, not as tall as one another', () => {
      tallRow = '4';
      render(windowed({ count: 100 }));
      scrollTo(1850);

      const first = Number(attributes('tbody tr[data-index]', 'data-index')[0]);
      const above = spacerHeight('before');

      expect(above).toBe(((first - 1) * ROW_HEIGHT) + TALL_ROW);
    });
  });

  describe('a list with more to come', () => {
    it('ends in a row that says so, which counts as a row', () => {
      render(windowed({ hasMore: true }));

      const more = document.querySelector('tbody tr.burni-table__row[data-loading=""]');
      const place = [more?.getAttribute('data-index'), more?.getAttribute('aria-rowindex')];
      const total = screen.getByRole('table').getAttribute('aria-rowcount');
      const words = more?.querySelector('td.burni-table__more > .burni-table__more-label')?.textContent;

      expect(place).toEqual(['3', '5']);
      expect(total).toBe('5');
      expect(words).toBe('Loading more');
    });

    it('says it in the words the caller chose', () => {
      render(windowed({
        hasMore: true,
        moreLabel: 'Fetching older sessions',
      }));

      const words = screen.getByText('Fetching older sessions');

      expect(words).not.toBeNull();
    });

    it('stands after the rows still on their way, and only once', () => {
      render(windowed({
        count: 5,
        hasMore: true,
      }));

      const pending = attributes('[data-pending]', 'data-index');
      const more = attributes('tr[data-loading]', 'data-index');

      expect(pending).toEqual(['3', '4']);
      expect(more).toEqual(['5']);
    });

    it('is not drawn for a caller that never said there was more', () => {
      render(windowed({}));

      const more = document.querySelector('tr[data-loading]');

      expect(more).toBeNull();
    });

    it('keeps the rule under the last row held, because something follows it', () => {
      const lastRowIsBare = (): boolean => {
        const cell = document.querySelector('[data-key="row-2"] > td') ?? undefined;

        return wears(cell, styles.cellNoBorder);
      };

      const { rerender } = render(windowed({ hasMore: true }));
      const followed = lastRowIsBare();

      rerender(windowed({}));

      const last = lastRowIsBare();

      expect(followed).toBe(false);
      expect(last).toBe(true);
    });
  });
});

describe('a table that scrolls', () => {
  const scrolledBy = (): readonly boolean[] => {
    const element = scroller();

    const marks = [element.hasAttribute('data-scrolled'), element.hasAttribute('data-scrolled-y')];

    return marks;
  };

  it('marks its scroller only in the direction something has passed under the edge', () => {
    render(windowed({}));

    const element = scroller();

    act(() => {
      fireEvent.scroll(element);
    });

    const still = scrolledBy();

    element.scrollLeft = 12;
    fireEvent.scroll(element);

    const sideways = scrolledBy();

    element.scrollLeft = 0;
    element.scrollTop = 12;
    fireEvent.scroll(element);

    const down = scrolledBy();

    expect(still).toEqual([false, false]);
    expect(sideways).toEqual([true, false]);
    expect(down).toEqual([false, true]);
  });

  it('is no taller than it was told, and has no scroller when it was told nothing', () => {
    const { rerender } = render(windowed({}));
    const limit = scroller().getAttribute('style');

    rerender(windowed({ maxHeight: undefined }));

    const unbounded = document.querySelector('.burni-table__scroll');

    expect(limit).toContain('370px');
    expect(unbounded).toBeNull();
  });

  describe('when its rows change', () => {
    const topAfter = (next: readonly Row[]): number => {
      const { rerender } = render(windowed({ async: undefined }));

      scroller().scrollTop = 40;

      rerender(windowed({
        async: undefined,
        rows: next,
      }));

      return scroller().scrollTop;
    };

    it('stays where it is for rows added after the rest', () => {
      const top = topAfter(rowsTo(6));

      expect(top).toBe(40);
    });

    it('stays where it is when it is handed the same rows again', () => {
      const top = topAfter([...held]);

      expect(top).toBe(40);
    });

    const replacements: readonly (readonly [string, readonly Row[]])[] = [
      ['rows put before them', [{ id: 'new' }, ...held]],
      ['another last row', [...held.slice(0, 2), { id: 'new' }]],
      ['fewer rows', held.slice(0, 2)],
    ];

    it.each(replacements)('goes back to the top for %s', (_, next) => {
      const top = topAfter(next);

      expect(top).toBe(0);
    });
  });
});
