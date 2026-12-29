import {
  type Column,
  Table,
  type TableProps,
} from '@linteljs/design-react';
import {
  type ReactNode,
  useLayoutEffect,
  useRef,
} from 'react';
import { createRoot, type Root } from 'react-dom/client';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

interface Run {
  readonly id: string;
  readonly note: string;
  readonly runs?: readonly Run[] | undefined;
}

type LookProps = Partial<TableProps<Run>>;

const LONG = 'a note that is far too long for the column it was put in';

const RUNS: readonly Run[] = [
  {
    id: 'one',
    note: LONG,
    runs: [{
      id: 'child',
      note: 'nested',
    }],
  },
  {
    id: 'two',
    note: 'short',
  },
];

const noteOf = (run: Run): string => {
  return run.note;
};

const COLUMNS: readonly Column<Run>[] = [
  {
    key: 'id',
    header: 'Id',
    width: '90px',
    render: (run) => {
      return run.id;
    },
  },
  {
    key: 'note',
    header: 'A heading that is long',
    align: 'end',
    variant: 'figure',
    width: '80px',
    render: noteOf,
  },
  {
    key: 'path',
    header: 'Path',
    variant: 'literal',
    render: noteOf,
  },
];

const many = (count: number): readonly Run[] => {
  return Array.from({ length: count }, (_, index) => {
    const run: Run = {
      id: `run ${String(index)}`,
      note: 'short',
    };

    return run;
  });
};

const runsOf = (run: Run): readonly Run[] | undefined => {
  return run.runs;
};

const keyOf = (run: Run): string => {
  return run.id;
};

let host: HTMLElement;
let root: Root;

beforeEach(() => {
  host = document.body.appendChild(document.createElement('div'));
  host.style.width = '600px';
  root = createRoot(host);
});

afterEach(async () => {
  root.unmount();
  host.remove();
  await userEvent.unhover(document.body);
});

const draw = async (props: LookProps = {}): Promise<void> => {
  root.render(
    <Table
      columns={COLUMNS}
      rows={RUNS}
      rowKey={keyOf}
      {...props}
    />,
  );

  const table = page.getByRole('table');

  await expect.element(table).toBeInTheDocument();
  await new Promise(requestAnimationFrame);
};

const all = (selector: string): HTMLElement[] => {
  const found = host.querySelectorAll<HTMLElement>(selector);

  return Array.from(found);
};

const one = (selector: string): HTMLElement => {
  const [element] = all(selector);

  if (element === undefined) {
    throw new Error(`Nothing matches ${selector}.`);
  }

  return element;
};

const styles = (selector: string, property: string): string[] => {
  return all(selector)
    .map((element) => {
      return getComputedStyle(element).getPropertyValue(property);
    });
};

const spacerSides = (): (string | undefined)[] => {
  return all('td[data-side]')
    .map((spacer) => {
      return spacer.dataset.side;
    });
};

const cutOff = (element: HTMLElement): boolean => {
  return element.scrollWidth > element.clientWidth;
};

describe('a column', () => {
  it('stands at the end from its head to its last cell when it is told to', async () => {
    await draw();

    const heads = styles('th', 'text-align');

    expect(heads).toEqual([
      'start',
      'end',
      'start',
    ]);

    const cells = styles('tbody > tr:first-child > td', 'text-align');

    expect(cells).toEqual([
      'start',
      'end',
      'start',
    ]);
  });

  it('sets a figure and a literal in mono, and only a figure quieter', async () => {
    await draw();

    const [
      plain,
      figure,
      literal,
    ] = styles('tbody > tr:first-child > td', 'font-family');
    const [
      ,
      quiet,
      loud,
    ] = styles('tbody > tr:first-child > td', 'color');

    expect(figure).toBe(literal);
    expect(figure).not.toBe(plain);
    expect(quiet).not.toBe(loud);
  });

  it('keeps its width and cuts what does not fit in a fixed table, and grows in any other', async () => {
    await draw({ layout: 'fixed' });

    const fixed = one('th:nth-child(2)');
    const cell = one('td:nth-child(2)');

    expect(one('table').dataset.layout).toBe('fixed');
    expect(fixed.offsetWidth).toBeLessThan(200);
    const headCut = cutOff(fixed);

    expect(headCut).toBe(true);
    const cellCut = cutOff(cell);

    expect(cellCut).toBe(true);

    const width = fixed.offsetWidth;

    await draw();

    expect(one('table').dataset.layout).toBeUndefined();
    expect(fixed.offsetWidth).toBeGreaterThan(width);
    const cellCutAfter = cutOff(cell);

    expect(cellCutAfter).toBe(false);
  });
});

describe('a sized column', () => {
  it('takes the width it is given, even one narrower than what it holds', async () => {
    const resizable = COLUMNS
      .map((column) => {
        const changed: Column<Run> = {
          ...column,
          resizable: true,
          width: '300px',
        };

        return changed;
      });

    await draw({
      columns: resizable,
      layout: 'fixed',
    });

    const wide = one('th:nth-child(2)').offsetWidth;

    await draw({
      columns: resizable
        .map((column) => {
          const changed: Column<Run> = {
            ...column,
            width: column.key === 'note' ? '60px' : column.width,
          };

          return changed;
        }),
      layout: 'fixed',
    });

    expect(wide).toBe(300);
    expect(one('th:nth-child(2)').offsetWidth).toBe(60);
  });
});

describe('a cell', () => {
  it('is clipped in a fixed table and only there', async () => {
    await draw({ layout: 'fixed' });

    const fixed = new Set([...styles('th', 'overflow-x'), ...styles('td', 'overflow-x')]);

    await draw({ layout: 'auto' });

    const auto = new Set([...styles('th', 'overflow-x'), ...styles('td', 'overflow-x')]);

    expect([...fixed]).toEqual(['hidden']);
    expect([...auto]).toEqual(['visible']);
  });
});

describe('a row', () => {
  it('ends a page unruled, however many pages follow', async () => {
    await draw({
      paging: 'pages',
      pageSize: 2,
      count: 9,
    });

    const rules = styles('td:first-child', 'border-block-end-width');

    expect(rules).toEqual(['1px', '0px']);
  });

  it('is ruled off from the next, and the last one is not', async () => {
    await draw();

    const rules = styles('td:first-child', 'border-block-end-width');

    expect(rules).toEqual(['1px', '0px']);
  });

  it('rounds its two outer ends under the pointer, and nothing between', async () => {
    await draw();
    await userEvent.hover(one('td:nth-child(2)'));

    const corners = (side: string): string[] => {
      return styles('tbody > tr:first-child > td', `border-${side}-radius`);
    };

    await expect.poll(() => {
      return corners('start-start')[0];
    }).not.toBe('0px');

    const [start, ...afterStart] = corners('start-start');
    const end = corners('end-end').at(-1);

    expect(afterStart).toEqual(['0px', '0px']);
    expect(end).toBe(start);
    const beforeEnd = corners('end-end').slice(0, -1);

    expect(beforeEnd).toEqual(['0px', '0px']);
  });
});

it('carries rows to new places when they are put in order, and not when some leave', async () => {
  const [
    first,
    second,
    third,
  ] = many(3);

  const rowsOf = (...held: readonly (Run | undefined)[]): LookProps => {
    const present: LookProps = {
      rows: held
        .filter((run) => {
          return run !== undefined;
        }),
    };

    return present;
  };

  // Past what a row's own entrance moves it.
  const carried = (): number => {
    return all('tbody > tr')
      .filter((row) => {
        const { m42 } = new DOMMatrix(getComputedStyle(row).transform);

        return Math.abs(m42) > 10;
      }).length;
  };

  await draw(rowsOf(first, second, third));
  await draw(rowsOf(second, third));

  for (let frame = 0; frame < 5; frame += 1) {
    const moved = carried();

    expect(moved).toBe(0);
    await new Promise(requestAnimationFrame);
  }

  await draw(rowsOf(third, second));

  await expect.poll(carried, { interval: 16 }).toBeGreaterThan(0);
});

describe('a sorted head', () => {
  it('is the only one lit, and turns its arrow over when it runs down', async () => {
    const sortable = COLUMNS
      .map((column) => {
        const changed: Column<Run> = {
          ...column,
          sortable: true,
        };

        return changed;
      });

    const sortedBy = async (direction: 'ascending' | 'descending'): Promise<void> => {
      await draw({
        columns: sortable,
        onSort: vi.fn(),
        sort: {
          key: 'note',
          direction,
        },
      });
    };

    await sortedBy('ascending');

    const [
      idle,
      lit,
      other,
    ] = styles('th', 'color');
    const [idleButton, litButton] = styles('th button', 'color');

    const [ink] = styles('td:nth-child(3)', 'color');

    expect(lit).toBe(ink);
    expect(lit).not.toBe(idle);
    expect(other).toBe(idle);
    expect(litButton).not.toBe(idleButton);

    await expect.poll(() => {
      return styles('th svg', 'opacity');
    }).toEqual([
      '0',
      '1',
      '0',
    ]);

    const upright = styles('th svg', 'rotate');

    expect(upright).toEqual([
      'none',
      'none',
      'none',
    ]);

    await sortedBy('descending');

    const turned = styles('th svg', 'rotate');

    expect(turned).toEqual([
      'none',
      '180deg',
      'none',
    ]);
  });
});

describe('a bounded table', () => {
  it('holds its head at the top, and fills it once rows pass under', async () => {
    await draw({
      rows: many(40),
      maxHeight: '10rem',
    });

    const scroller = one('table').parentElement;
    const head = one('th');
    const { top } = head.getBoundingClientRect();
    const [clear] = styles('th', 'background-color');

    scroller?.scrollTo(0, 60);

    await expect.poll(() => {
      return styles('th', 'background-color')[0];
    }).not.toBe(clear);

    expect(head.getBoundingClientRect().top).toBe(top);
    // Down is not across, so nothing is under a frozen column yet.
    expect(scroller?.hasAttribute('data-scrolled')).toBe(false);
  });

  it('keeps a position its caller restores as it is drawn', async () => {
    const Restored = (): ReactNode => {
      const ref = useRef<HTMLDivElement>(null);

      useLayoutEffect(() => {
        ref.current
          ?.querySelector('table')
          ?.parentElement?.scrollTo(0, 60);
      }, []);

      return (
        <div ref={ref}>
          <Table
            columns={COLUMNS}
            rowKey={keyOf}
            rows={many(40)}
            maxHeight="10rem"
          />
        </div>
      );
    };

    root.render(<Restored />);

    const table = page.getByRole('table');

    await expect.element(table).toBeInTheDocument();
    await new Promise(requestAnimationFrame);

    expect(one('table').parentElement?.scrollTop).toBe(60);
  });

  it('goes back to its top when its rows change order, and not when they are only drawn again', async () => {
    const [first, ...others] = many(40);
    const bounded: LookProps = {
      rows: many(40),
      maxHeight: '10rem',
    };

    await draw(bounded);

    const scroller = one('table').parentElement;

    scroller?.scrollTo(0, 60);

    await draw({
      ...bounded,
      rows: many(40),
    });

    expect(scroller?.scrollTop).toBe(60);

    await draw({
      ...bounded,
      rows: first === undefined ? others : [...others, first],
    });

    expect(scroller?.scrollTop).toBe(0);
  });

  it('stays where it is when the rows it was waiting for arrive', async () => {
    const waiting: LookProps = {
      rows: many(40),
      count: 60,
      async: true,
      maxHeight: '10rem',
    };

    await draw(waiting);

    const scroller = one('table').parentElement;

    scroller?.scrollTo(0, 60);

    await draw({
      ...waiting,
      rows: many(60),
    });

    expect(scroller?.scrollTop).toBe(60);
  });

  it('stays where it is when more rows are added after the ones it has', async () => {
    await draw({
      rows: many(40),
      maxHeight: '10rem',
    });

    const scroller = one('table').parentElement;

    scroller?.scrollTo(0, 60);

    await draw({
      rows: many(60),
      maxHeight: '10rem',
    });

    expect(scroller?.scrollTop).toBe(60);
  });

  it('can be reached and scrolled from the keyboard', async () => {
    await draw({
      rows: many(40),
      maxHeight: '10rem',
    });

    const scroller = one('table').parentElement;

    await expect.poll(() => {
      return scroller?.tabIndex;
    }).toBe(0);
  });

  it('leaves its head in the flow when it has no bound, and draws no scroller', async () => {
    await draw();

    const holder = one('table').parentElement;

    expect(holder?.className).toContain('ljd-table__frame');

    const positions = styles('th', 'position');

    expect(positions).toEqual([
      'relative',
      'relative',
      'relative',
    ]);
  });

  it('holds a frozen column at the edge, over the others and under its own head', async () => {
    const [first, ...others] = COLUMNS;
    const frozen = first === undefined
      ? []
      : [{
          ...first,
          frozen: true,
        }];

    host.style.width = '160px';

    await draw({
      columns: [...frozen, ...others],
      layout: 'fixed',
      maxHeight: '10rem',
    });

    const scroller = one('table').parentElement;
    const { left } = one('td').getBoundingClientRect();
    const [clear] = styles('td', 'background-color');

    scroller?.scrollTo(40, 0);

    await expect.poll(() => {
      return styles('td', 'background-color')[0];
    }).not.toBe(clear);

    expect(one('td').getBoundingClientRect().left).toBe(left);
    expect(one('th').getBoundingClientRect().left).toBe(left);

    const held = styles('tbody > tr:first-child > td', 'position');

    expect(held).toEqual([
      'sticky',
      'static',
      'static',
    ]);

    expect(scroller?.hasAttribute('data-scrolled-y')).toBe(false);

    const [headLayer, nextHead] = styles('th', 'z-index').map(Number);
    const cellLayer = Number(styles('td', 'z-index')[0]);

    expect(headLayer).toBeGreaterThan(cellLayer);
    expect(headLayer).toBeGreaterThan(Number(nextHead));
  });
});

describe('a busy table', () => {
  it('fades its rows, and says so once in its last head and once over the rows', async () => {
    await draw({ busyLabel: 'Sorting' });

    const [calm] = styles('tbody', 'opacity');

    expect(calm).toBe('1');
    const calmMarks = all('.ljd-table__loading, .ljd-table__busy');

    expect(calmMarks).toEqual([]);

    await draw({
      busy: true,
      busyLabel: 'Sorting',
    });

    await expect.poll(() => {
      return Number(styles('tbody', 'opacity')[0]);
    }).toBeLessThan(0.5);

    const flagged = one('table').hasAttribute('data-busy');

    expect(flagged).toBe(true);
    expect(one('th:last-child .ljd-table__loading').textContent).toBe('Sorting');
    const headMarks = all('.ljd-table__loading');

    expect(headMarks).toHaveLength(1);
    expect(one('.ljd-table__busy').textContent).toContain('Sorting');

    await draw({ busy: true });

    const unnamedMarks = all('.ljd-table__loading, .ljd-table__busy');

    expect(unnamedMarks).toEqual([]);
  });
});

describe('a nested table', () => {
  const nested = (expanded: readonly string[]): LookProps => {
    const props: LookProps = {
      getChildren: (run) => {
        return run.runs;
      },
      expanded: new Set(expanded),
      onExpandedChange: vi.fn(),
    };

    return props;
  };

  it('opens a child row from nothing to its full height, set in from its parent', async () => {
    await draw(nested([]));

    const child = one('tr[data-key="child"]');
    const box = one('tr[data-key="child"] .ljd-table__box');

    // Shut from the first frame: it has nowhere to close from.
    const openAtFirst = child.hasAttribute('data-open');

    expect(openAtFirst).toBe(false);
    expect(child.offsetHeight).toBe(0);
    expect(getComputedStyle(box).opacity).toBe('0');

    await draw(nested(['one']));

    // It travels there: it is part open on the way.
    expect(child.offsetHeight).toBeLessThan(20);

    await expect.poll(() => {
      return child.offsetHeight;
    }).toBeGreaterThan(30);

    await expect.poll(() => {
      return getComputedStyle(box).opacity;
    }).toBe('1');

    expect(child.dataset.depth).toBe('1');

    const [parentInset, childInset] = styles('td:first-child', 'padding-inline-start').map(Number.parseFloat);

    expect(childInset).toBeGreaterThan(Number(parentInset));
  });

  it('hides the twisty of a row with nothing in it, from the eye, the keyboard and a reader', async () => {
    await draw(nested(['one']));

    const [parent, leaf] = all('.ljd-table__twisty');

    expect(leaf?.tabIndex).toBe(-1);
    expect(leaf?.getAttribute('aria-hidden')).toBe('true');
    expect(leaf?.hasAttribute('aria-expanded')).toBe(false);
    expect(leaf?.hasAttribute('aria-label')).toBe(false);
    expect(leaf && getComputedStyle(leaf).visibility).toBe('hidden');

    expect(parent?.tabIndex).toBe(0);
    expect(parent?.hasAttribute('aria-hidden')).toBe(false);
    expect(parent && getComputedStyle(parent).visibility).toBe('visible');
  });
});

describe('a table with no rows', () => {
  it('says so across every column, and leaves more room on a first load', async () => {
    await draw({
      rows: [],
      empty: 'Nothing here',
    });

    const cell = one('tbody td');
    const empty = cell.offsetHeight;

    expect(cell.offsetWidth).toBe(one('table').offsetWidth);
    expect(cell.className).toContain('ljd-table__empty');

    await draw({
      rows: [],
      loading: 'Loading',
    });

    expect(one('tbody td').offsetHeight).toBeGreaterThan(empty);
    expect(one('tbody td').className).toContain('ljd-table__first-load');
  });
});

describe('a row still on its way', () => {
  const [first, ...others] = COLUMNS;
  const frozen = first === undefined
    ? []
    : [{
        ...first,
        frozen: true,
      }];
  const waiting: LookProps = {
    columns: [...frozen, ...others],
    rows: many(3),
    count: 4,
    hasMore: true,
    moreLabel: 'Loading more',
    async: true,
    maxHeight: '20rem',
  };

  it('stands in for the row to come, each bar where its figure would be', async () => {
    await draw({
      ...waiting,
      layout: 'fixed',
    });

    await expect.poll(() => {
      return all('tr[data-pending]').length;
    }).toBe(1);

    const marks = all('tr:not([data-loading])')
      .map((line) => {
        const cells = Array.from(line.children, (cell) => {
          const held = cell.hasAttribute('data-frozen');
          const align = cell.getAttribute('data-align');

          return `${String(align)} ${String(held)}`;
        });

        return cells.join(', ');
      });
    const alike = new Set(marks);

    expect(marks).toHaveLength(5);
    expect([...alike]).toEqual(['null true, end false, null false']);

    const gaps = all('.ljd-table__pending')
      .map((bar) => {
        const outer = bar
          .closest('td')
          ?.getBoundingClientRect();
        const inner = bar.getBoundingClientRect();
        const before = inner.left - (outer?.left ?? 0);
        const after = (outer?.right ?? 0) - inner.right;

        const lean = Math.round(before - after);

        return Math.sign(lean);
      });

    expect(gaps).toEqual([
      -1,
      1,
      -1,
    ]);

    const held = styles('tr[data-pending] > td', 'position');
    const clipped = styles('tr[data-pending] > td', 'overflow-x');

    expect(held).toEqual([
      'sticky',
      'static',
      'static',
    ]);

    expect(clipped).toEqual([
      'hidden',
      'hidden',
      'hidden',
    ]);

    await draw({
      ...waiting,
      layout: 'auto',
    });

    const loose = styles('tr[data-pending] > td', 'overflow-x');

    expect(loose).toEqual([
      'visible',
      'visible',
      'visible',
    ]);
  });

  it('is numbered after the rows it has, and so is the one that loads more', async () => {
    await draw(waiting);

    await expect.poll(() => {
      return all('tr[data-loading]').length;
    }).toBe(1);

    const pending = one('tr[data-pending]').getAttribute('aria-rowindex');
    const more = one('tr[data-loading]');
    const moreCell = one('tr[data-loading] > td');
    const table = one('table');

    const count = table.getAttribute('aria-rowcount');
    const moreIndex = more.getAttribute('aria-rowindex');

    expect(pending).toBe('5');
    expect(moreIndex).toBe('6');
    expect(more.textContent).toBe('Loading more');
    expect(moreCell.offsetWidth).toBe(table.offsetWidth);
    // Four rows, the one that loads more, and the head: not only the ones it was told to count.
    expect(count).toBe('6');
  });
});

describe('a column being dragged', () => {
  it('keeps its own bar lit and the drag cursor on, until it is let go or taken away', async () => {
    const sized = COLUMNS
      .map((column) => {
        const sizedColumn: Column<Run> = {
          ...column,
          resizable: true,
        };

        return sizedColumn;
      });

    await draw({
      columns: sized,
      layout: 'fixed',
      onColumnResize: vi.fn(),
    });

    const [handle, other] = all('.ljd-table__resize');

    const lit = (): string[] => {
      const bars = [handle, other];

      return bars
        .map((bar) => {
          return bar === undefined ? '' : getComputedStyle(bar, '::before').opacity;
        });
    };

    const dragging = (): string => {
      const { cursor } = getComputedStyle(one('table'));
      const active = all('[data-active]').length;

      return `${cursor} ${String(active)}`;
    };

    // A made-up pointer cannot be captured.
    vi.spyOn(HTMLElement.prototype, 'setPointerCapture').mockReturnValue();
    handle?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));

    await expect.poll(lit).toEqual(['1', '0']);

    const whileHeld = dragging();

    expect(whileHeld).toBe('col-resize 1');

    handle?.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true }));

    await expect.poll(lit).toEqual(['0', '0']);

    const after = dragging();

    expect(after).toBe('auto 0');
    vi.restoreAllMocks();
  });
});

describe('the children of a row', () => {
  const family: readonly Run[] = [{
    id: 'one',
    note: 'short',
    runs: many(3),
  }];

  const props = (open: boolean): LookProps => {
    const keys = open ? ['one'] : [];
    const familyProps: LookProps = {
      rows: family,
      getChildren: runsOf,
      expanded: new Set(keys),
      onExpandedChange: vi.fn(),
    };

    return familyProps;
  };

  const heights = (): number[] => {
    return all('tr[data-depth="1"]')
      .map((row) => {
        return row.getBoundingClientRect().height;
      });
  };

  const shortest = (): number => {
    return Math.min(...heights());
  };

  // How far the first is ahead of the last, which stands 1px shorter for want of a rule.
  const leadOf = (frame: readonly number[]): number => {
    return (frame[0] ?? 0) - (frame.at(-1) ?? 0);
  };

  // Every frame from here until they have all landed.
  const watch = async (landed: () => boolean): Promise<number[][]> => {
    const frames: number[][] = [];

    while (!landed()) {
      await new Promise(requestAnimationFrame);
      frames.push(heights());
    }

    return frames;
  };

  it('open from the first down, close from the last up, and lie still in between', async () => {
    await draw(props(false));
    await draw(props(true));

    const opening = await watch(() => {
      return shortest() > 30;
    });
    const firstLed = opening
      .some((frame) => {
        return leadOf(frame) > 1;
      });

    expect(firstLed).toBe(true);

    await expect.poll(() => {
      return Math.max(...heights()) - shortest();
    }).toBeLessThanOrEqual(1);

    const full = shortest();

    await draw({
      ...props(true),
      rows: [...family],
    });

    const stillFull = shortest();

    expect(stillFull).toBe(full);

    await draw(props(false));

    const closing = await watch(() => {
      return Math.max(...heights()) === 0;
    });
    const lastLed = closing
      .some((frame) => {
        return leadOf(frame) > 1;
      });
    const firstEverLed = closing
      .some((frame) => {
        return leadOf(frame) < 0;
      });

    expect(lastLed).toBe(true);
    expect(firstEverLed).toBe(false);
  });

  it('open afresh when their row comes back after leaving', async () => {
    await draw(props(true));
    await expect.poll(shortest).toBeGreaterThan(30);

    await draw({
      ...props(true),
      rows: many(1),
    });

    await draw(props(true));

    const returning = shortest();

    expect(returning).toBeLessThan(20);
  });

  it('read quieter than the row that owns them, whose first cell reads loudest', async () => {
    await draw(props(true));

    const [owner, child] = styles('td:first-child', 'color');
    const [
      ,
      ,
      plain,
    ] = styles('tbody > tr:first-child > td', 'color');
    const subjects = all('.ljd-table__subject');
    const firsts = all('td:first-child');

    expect(owner).not.toBe(plain);
    expect(child).toBe(plain);
    expect(subjects).toEqual(firsts);
  });

  it('are pointed at by a twisty that turns down with the reading order', async () => {
    await draw(props(true));

    await expect.poll(() => {
      return styles('.ljd-table__twisty[aria-expanded]', 'rotate');
    }).toEqual(['90deg']);
  });
});

describe('a windowed table', () => {
  const windowed: LookProps = {
    rows: many(200),
    async: true,
    maxHeight: '12rem',
  };

  it('holds the height of what it skips, on both sides', async () => {
    await draw(windowed);

    const scroller = one('table').parentElement;

    await expect.poll(() => {
      return all('tr[data-key]').length;
    }).toBeLessThan(60);

    const whole = scroller?.scrollHeight ?? 0;

    expect(whole).toBeGreaterThan(200 * 30);

    const atTop = spacerSides();

    expect(atTop).toEqual(['after']);

    scroller?.scrollTo(0, whole / 2);

    await expect.poll(spacerSides).toEqual(['before', 'after']);

    expect(one('td[data-side]').offsetWidth).toBe(one('table').offsetWidth);
    const drift = Math.abs((scroller?.scrollHeight ?? 0) - whole);

    expect(drift).toBeLessThan(whole / 10);
  });

  it('makes room for the height its rows really have, once it has drawn them', async () => {
    const tallStyle = { height: '100px' };
    const tall = COLUMNS
      .map((column) => {
        const tallColumn: Column<Run> = {
          ...column,
          render: () => {
            return <div style={tallStyle} />;
          },
        };

        return tallColumn;
      });

    await draw({
      ...windowed,
      columns: tall,
    });

    const scroller = one('table').parentElement;

    await expect.poll(() => {
      scroller?.scrollBy(0, 100);

      const skipped = Number(one('tr[data-key]').dataset.index);

      return skipped > 2 && one('td[data-side="before"]').offsetHeight / skipped;
    }).toBeGreaterThan(100);
  });

  it('keeps its spacers full width, and from being read', async () => {
    await draw(windowed);

    const scroller = one('table').parentElement;

    scroller?.scrollTo(0, 3000);
    await expect.poll(spacerSides).toEqual(['before', 'after']);

    const { offsetWidth } = one('table');
    const spacers = all('td[data-side]')
      .map((spacer) => {
        const hidden = spacer.parentElement?.getAttribute('aria-hidden');

        return `${String(hidden)} ${String(spacer.offsetWidth === offsetWidth)}`;
      });

    expect(spacers).toEqual(['true true', 'true true']);
  });

  it('brings a row in by its place on screen, not its place in the list', async () => {
    await draw(windowed);

    const [first, second] = styles('tr[data-key]', 'animation-delay').map(Number.parseFloat);

    expect(second).toBeGreaterThan(Number(first));

    one('table').parentElement?.scrollTo(0, 5000);

    await expect.poll(() => {
      return Number(one('tr[data-key]').dataset.index);
    }).toBeGreaterThan(50);

    const [far] = styles('tr[data-key]', 'animation-delay').map(Number.parseFloat);

    expect(far).toBe(first);
  });

  it('windows an infinite table without being asked, and no other', async () => {
    await draw({
      rows: many(200),
      paging: 'infinite',
      maxHeight: '12rem',
    });

    await expect.poll(() => {
      return all('tr[data-key]').length;
    }).toBeLessThan(60);

    await draw({
      rows: many(200),
      maxHeight: '12rem',
    });

    await expect.poll(() => {
      return all('tr[data-key]').length;
    }).toBe(200);
  });

  it('tells its caller which rows it is drawing', async () => {
    const ranges: number[] = [];

    await draw({
      ...windowed,
      onRangeChange: ({ start, end }) => {
        ranges.push(start, end);
      },
    });

    await expect.poll(() => {
      return ranges.at(-1);
    }).toBeGreaterThan(3);

    const firstRow = ranges.at(-2);

    expect(firstRow).toBe(0);

    const scroller = one('table').parentElement;

    scroller?.scrollTo(0, scroller.scrollHeight);

    await expect.poll(() => {
      return ranges.at(-1);
    }).toBe(199);

    const lastStart = ranges.at(-2);

    expect(lastStart).toBeGreaterThan(100);
  });
});
