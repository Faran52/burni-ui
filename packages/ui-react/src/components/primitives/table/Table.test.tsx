import {
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

      expect(held).toBe('');

      await user.pointer({ keys: '[/MouseLeft]' });

      const isResizing = table.hasAttribute('data-resizing');

      expect(isResizing).toBe(false);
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
