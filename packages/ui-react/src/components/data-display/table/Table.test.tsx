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
import userEvent from '@testing-library/user-event';
import { invariant } from 'es-toolkit';
import { renderToString } from 'react-dom/server';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  type Column,
  type SortState,
  Table,
  type TableProps,
} from './Table.tsx';

interface Row {
  readonly id: string;
  readonly agent: string;
  readonly turns: number;
  readonly children?: readonly Row[] | undefined;
}

const rows: readonly Row[] = [
  {
    id: 'cc',
    agent: 'Claude Code',
    turns: 1284,
    children: [{
      id: 'cc-1',
      agent: 'Refactor',
      turns: 48,
    }],
  },
  {
    id: 'cx',
    agent: 'Codex',
    turns: 337,
  },
];

const columns: readonly Column<Row>[] = [
  {
    key: 'agent',
    header: 'Agent',
    sortable: true,
    render: (row) => {
      return row.agent;
    },
  },
  {
    key: 'turns',
    header: 'Turns',
    align: 'end',
    render: (row) => {
      return String(row.turns);
    },
  },
];

const rowKey = (row: Row): string => {
  return row.id;
};

const childrenOf = (row: Row): readonly Row[] | undefined => {
  return row.children;
};

const wears = (element: Element, style: StyleArg): boolean => {
  const names = part('', style).className
    .trim()
    .split(' ');

  return names
    .every((name) => {
      return element.classList.contains(name);
    });
};

describe('Table', () => {
  it('counts every row it holds, including the ones a reader cannot see yet', () => {
    render(
      <Table
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        getChildren={(r) => {
          return r.children;
        }}
      />,
    );

    const tableRowcount = screen.getByRole('table').getAttribute('aria-rowcount');

    expect(tableRowcount).toBe('4');
  });

  it('makes a head a button only where a caller can sort by it', () => {
    render(
      <Table
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        onSort={vi.fn()}
      />,
    );

    const agentButton = screen.getByRole('button', { name: /Agent/ });

    expect(agentButton).not.toBeNull();

    const turnsButton = screen.queryByRole('button', { name: /Turns/ });

    expect(turnsButton).toBeNull();
  });

  it('draws no head button at all when nothing can sort', () => {
    render(
      <Table
        columns={columns}
        rows={rows}
        rowKey={rowKey}
      />,
    );

    const agentButton = screen.queryByRole('button', { name: /Agent/ });

    expect(agentButton).toBeNull();
  });

  it('reports the column a reader asked to sort by', async () => {
    const user = userEvent.setup();
    const onSort = vi.fn();

    render(
      <Table
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        onSort={onSort}
      />,
    );

    await user.click(screen.getByRole('button', { name: /Agent/ }));

    expect(onSort).toHaveBeenCalledWith('agent');
  });

  it('says which way it is sorted, because the head is the only place that can', () => {
    const sort: SortState = {
      key: 'agent',
      direction: 'descending',
    };

    render(
      <Table
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        onSort={vi.fn()}
        sort={sort}
      />,
    );

    const agentColumnheaderSort = screen.getByRole('columnheader', { name: /Agent/ }).getAttribute('aria-sort');

    expect(agentColumnheaderSort)
      .toBe('descending');
  });

  it('says what was looked for when it has nothing, rather than saying no data', () => {
    render(
      <Table
        columns={columns}
        rows={[]}
        rowKey={rowKey}
        empty="No sessions since Tuesday"
      />,
    );

    const noSessionsSinceTuesdayText = screen.getByText('No sessions since Tuesday');

    expect(noSessionsSinceTuesdayText).not.toBeNull();
  });

  it('replaces its body on a first load, rather than showing an empty one', () => {
    render(
      <Table
        columns={columns}
        rows={[]}
        rowKey={rowKey}
        loading="Reading history"
        empty="None"
      />,
    );

    const readingHistoryText = screen.getByText('Reading history');

    expect(readingHistoryText).not.toBeNull();

    const noneText = screen.queryByText('None');

    expect(noneText).toBeNull();
  });

  it('names the twisty after the row it opens, not after itself', () => {
    render(
      <Table
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        getChildren={(r) => {
          return r.children;
        }}
        expandLabel={(row) => {
          return `Show rows under ${row.agent}`;
        }}
        onExpandedChange={vi.fn()}
      />,
    );

    const showRowsUnderButton = screen.getByRole('button', { name: 'Show rows under Claude Code' });

    expect(showRowsUnderButton).not.toBeNull();
  });

  it('asks the caller to open a row, because the caller owns which are open', async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();

    render(
      <Table
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        getChildren={(r) => {
          return r.children;
        }}
        expandLabel={(row) => {
          return `Show rows under ${row.agent}`;
        }}
        onExpandedChange={onExpandedChange}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Show rows under Claude Code' }));

    expect(onExpandedChange).toHaveBeenCalledWith('cc', true);
  });

  it('pages with its own paginator, and numbers each row by its place in the whole set', async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();

    render(
      <Table
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        paging="pages"
        page={3}
        pageSize={2}
        count={10}
        onPageChange={onPageChange}
        pagingLabel="Sessions"
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Next page' }));

    const table = screen.getByRole('table');
    const first = screen.getByRole('row', { name: /Claude Code/ });

    const sessionsNavigation = screen.getByRole('navigation', { name: 'Sessions' });

    expect(sessionsNavigation).not.toBeNull();
    expect(onPageChange).toHaveBeenCalledWith(4);

    const tableRowcount = table.getAttribute('aria-rowcount');

    expect(tableRowcount).toBe('11');

    const firstRowindex = first.getAttribute('aria-rowindex');

    expect(firstRowindex).toBe('6');
  });

  it('counts the rows it holds when a paged table is not told the total', () => {
    render(
      <Table
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        paging="pages"
        onPageChange={vi.fn()}
      />,
    );

    const tableRowcount = screen.getByRole('table').getAttribute('aria-rowcount');

    expect(tableRowcount).toBe('3');
  });

  it('submits no form it sits in, whichever of its buttons is pressed', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const sized = columns
      .map((column) => {
        const sizedColumn = {
          ...column,
          resizable: true,
        };

        return sizedColumn;
      });

    render(
      <form onSubmit={onSubmit}>
        <Table
          columns={sized}
          rows={rows}
          rowKey={rowKey}
          getChildren={childrenOf}
          onSort={vi.fn()}
          onColumnResize={vi.fn()}
        />
      </form>,
    );

    const sort = screen.getByRole('button', { name: 'Agent' });
    const twisty = document.querySelector('.burni-table__twisty');
    const handle = screen.getByRole('button', { name: 'Resize column' });

    const buttons = [
      sort,
      twisty,
      handle,
    ];

    for (const button of buttons) {
      invariant(button !== null, 'The table drew no such button.');
      await user.click(button);
    }

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('numbers its rows by page only when it has pages', () => {
    const { rerender } = render(
      <Table
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        paging="pages"
        page={2}
        pageSize={2}
        count={9}
      />,
    );

    const firstIndex = (): string | null | undefined => {
      return document.querySelector('tbody tr')?.getAttribute('aria-rowindex');
    };

    const onPageTwo = firstIndex();

    expect(onPageTwo).toBe('4');

    rerender(
      <Table
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        page={2}
        pageSize={2}
      />,
    );

    const unpaged = firstIndex();

    expect(unpaged).toBe('2');
  });

  it('draws a foot only for something to put in it, and a paginator only for a paged table', () => {
    const drawFoot = (props: Partial<TableProps<Row>>): Element | null => {
      cleanup();

      render(
        <Table
          columns={columns}
          rows={rows}
          rowKey={rowKey}
          {...props}
        />,
      );

      return document.querySelector('.burni-table__foot');
    };

    const none = drawFoot({});

    expect(none).toBeNull();

    const own = drawFoot({
      footer: 'Two agents',
      onPageChange: vi.fn(),
    });

    expect(own?.textContent).toBe('Two agents');

    const uncontrolled = drawFoot({
      paging: 'pages',
      footer: 'Two agents',
    });

    expect(uncontrolled?.textContent).toBe('Two agents');

    const paged = drawFoot({
      paging: 'pages',
      pageSize: 1,
      onPageChange: vi.fn(),
    });
    const pages = paged?.querySelectorAll('[data-part="item"]');

    // Not told a total, it pages through the rows it holds.
    expect(pages).toHaveLength(2);

    const sized = drawFoot({
      paging: 'pages',
      onPageChange: vi.fn(),
      onPageSizeChange: vi.fn(),
    });
    const sizer = sized?.querySelector('[role="combobox"]');

    expect(sizer).not.toBeNull();
  });

  it('draws its rows, not the empty words, once it has some', () => {
    render(
      <Table
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        empty="Nothing here"
      />,
    );

    const empty = screen.queryByText('Nothing here');

    expect(empty).toBeNull();
  });

  it('keeps its busy words in the head from being read twice', () => {
    render(
      <Table
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        busy
        busyLabel="Sorting"
      />,
    );

    const mark = document.querySelector('.burni-table__loading');

    expect(mark?.getAttribute('aria-hidden')).toBe('true');
  });

  it('carries its own class beside the one a caller gives it', () => {
    render(
      <Table
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        className="sessions"
      />,
    );

    const table = screen.getByRole('table');
    const named = table.classList.contains('burni-table') && table.classList.contains('sessions');

    expect(named).toBe(true);
  });

  it('holds its columns to their widths only when it is told they are fixed', () => {
    const { rerender } = render(
      <Table
        columns={columns}
        rows={rows}
        rowKey={rowKey}
      />,
    );
    const table = screen.getByRole('table');
    const auto = [table.getAttribute('data-layout'), wears(table, styles.fixedLayout)];

    rerender(
      <Table
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        layout="fixed"
      />,
    );

    const fixed = [table.getAttribute('data-layout'), wears(table, styles.fixedLayout)];

    expect(auto).toEqual([null, false]);
    expect(fixed).toEqual(['fixed', true]);
  });

  it('names its paginator for a caller that does not', () => {
    render(
      <Table
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        paging="pages"
        onPageChange={vi.fn()}
      />,
    );

    const pages = screen.queryByRole('navigation', { name: 'Pages' });

    expect(pages).not.toBeNull();
  });

  it('puts a loader over its rows while it fetches, once it has words for it', () => {
    const loaders = (props: Partial<TableProps<Row>>): readonly (string | null)[] => {
      cleanup();

      render(
        <Table
          columns={columns}
          rows={rows}
          rowKey={rowKey}
          {...props}
        />,
      );

      const found = document.querySelectorAll('.burni-table__frame > .burni-table__busy');

      return Array.from(found)
        .map((loader) => {
          return loader.textContent;
        });
    };

    const busy = loaders({
      busy: true,
      busyLabel: 'Sorting',
    });
    const idle = loaders({ busyLabel: 'Sorting' });
    const wordless = loaders({ busy: true });

    expect(busy).toEqual(['Sorting']);
    expect(idle).toEqual([]);
    expect(wordless).toEqual([]);
  });

  describe('a nested row', () => {
    it('does nothing when it is pressed and nobody is told', async () => {
      const user = userEvent.setup();

      render(
        <Table
          columns={columns}
          rows={rows}
          rowKey={rowKey}
          getChildren={childrenOf}
        />,
      );

      const twisty = screen.getByRole('button');

      await user.click(twisty);

      const expanded = twisty.getAttribute('aria-expanded');

      expect(expanded).toBe('false');
    });

    it('is marked with its depth, and a leaf with being one, only in a table that nests', () => {
      const depths = (): (string | null)[] => {
        const drawn = document.querySelectorAll('tbody tr');

        return Array.from(drawn)
          .map((row) => {
            return row.getAttribute('data-depth');
          });
      };

      const { rerender } = render(
        <Table
          columns={columns}
          rows={rows}
          rowKey={rowKey}
          getChildren={childrenOf}
        />,
      );

      const nested = depths();
      const leaves = document.querySelectorAll('[data-leaf]');

      expect(nested).toEqual([
        '0',
        '1',
        '0',
      ]);

      expect(leaves).toHaveLength(2);

      rerender(
        <Table
          columns={columns}
          rows={rows}
          rowKey={rowKey}
        />,
      );

      const flat = depths();

      expect(flat).toEqual([null, null]);
    });

    it('is already open in markup made on a server', () => {
      const markup = renderToString(
        <Table
          columns={columns}
          rows={rows}
          rowKey={rowKey}
          getChildren={childrenOf}
          expanded={new Set(['cc'])}
        />,
      );
      const drawn = new DOMParser().parseFromString(markup, 'text/html');
      const open = [...drawn.querySelectorAll('tr[data-open]')]
        .map((row) => {
          return row.getAttribute('data-key');
        });

      expect(open).toEqual(['cc-1']);
    });
  });

  describe('a resizable column', () => {
    const resizable = columns
      .map((column) => {
        const resizableColumn = {
          ...column,
          width: '10rem',
          resizable: true,
        };

        return resizableColumn;
      });

    const renderResizable = (onColumnResize: (key: string, width: number) => void): HTMLElement => {
      render(
        <Table
          columns={resizable}
          rows={rows}
          rowKey={rowKey}
          layout="fixed"
          onColumnResize={onColumnResize}
        />,
      );

      return screen.getByRole('button', { name: 'Resize column' });
    };

    it('names its handle, and says it is resizing only while one is held', async () => {
      const user = userEvent.setup();
      const target = renderResizable(vi.fn());
      const table = screen.getByRole('table');

      await user.pointer({
        keys: '[MouseLeft>]',
        target,
      });

      const held = table.getAttribute('data-resizing');
      const grabbing = wears(table, styles.resizing);

      expect(held).toBe('');
      expect(grabbing).toBe(true);

      await user.pointer({ keys: '[/MouseLeft]' });

      const isResizing = table.hasAttribute('data-resizing');
      const stillGrabbing = wears(table, styles.resizing);

      expect(isResizing).toBe(false);
      expect(stillGrabbing).toBe(false);
    });

    it('draws no handle for a caller that takes no width', () => {
      render(
        <Table
          columns={resizable}
          rows={rows}
          rowKey={rowKey}
          layout="fixed"
        />,
      );

      const handle = screen.queryByRole('button', { name: 'Resize column' });

      expect(handle).toBeNull();
    });

    it('reports nothing while the pointer only passes over the handle', () => {
      const onColumnResize = vi.fn();
      const handle = renderResizable(onColumnResize);

      fireEvent.pointerMove(handle, { clientX: 200 });

      expect(onColumnResize).not.toHaveBeenCalled();
    });

    // happy-dom lays nothing out, so the column starts at 0 and the width is the distance alone.
    it('settles on the width at release, not on the last one a frame let through', () => {
      const onColumnResize = vi.fn();
      const handle = renderResizable(onColumnResize);

      fireEvent.pointerDown(handle, { clientX: 100 });
      fireEvent.pointerMove(handle, { clientX: 200 });
      fireEvent.pointerMove(handle, { clientX: 260 });
      fireEvent.pointerUp(handle);

      expect(onColumnResize).toHaveBeenLastCalledWith('agent', 160);
    });

    it('stops at a width that can still be read', () => {
      const onColumnResize = vi.fn();
      const handle = renderResizable(onColumnResize);

      fireEvent.pointerDown(handle, { clientX: 100 });
      fireEvent.pointerMove(handle, { clientX: 10 });

      expect(onColumnResize).toHaveBeenLastCalledWith('agent', 48);
    });
  });
});
