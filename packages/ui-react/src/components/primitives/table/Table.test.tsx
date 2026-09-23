import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Table } from './Table.tsx';

import type { Column } from './Table.tsx';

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

    expect(screen.getByRole('table').getAttribute('aria-rowcount')).toBe('4');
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

    expect(screen.getByRole('button', { name: /Agent/ })).not.toBeNull();
    expect(screen.queryByRole('button', { name: /Turns/ })).toBeNull();
  });

  it('draws no head button at all when nothing can sort', () => {
    render(
      <Table
        columns={columns}
        rows={rows}
        rowKey={rowKey}
      />,
    );

    expect(screen.queryByRole('button', { name: /Agent/ })).toBeNull();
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
    render(
      <Table
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        onSort={vi.fn()}
        sort={{
          key: 'agent',
          direction: 'descending',
        }}
      />,
    );

    expect(screen.getByRole('columnheader', { name: /Agent/ }).getAttribute('aria-sort'))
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

    expect(screen.getByText('No sessions since Tuesday')).not.toBeNull();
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

    expect(screen.getByText('Reading history')).not.toBeNull();
    expect(screen.queryByText('None')).toBeNull();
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

    expect(screen.getByRole('button', { name: 'Show rows under Claude Code' })).not.toBeNull();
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

    expect(screen.getByRole('navigation', { name: 'Sessions' })).not.toBeNull();
    expect(onPageChange).toHaveBeenCalledWith(4);
    expect(table.getAttribute('aria-rowcount')).toBe('11');
    expect(first.getAttribute('aria-rowindex')).toBe('6');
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

    expect(screen.getByRole('table').getAttribute('aria-rowcount')).toBe('3');
  });

  it('names a resize handle, and says it is resizing while one is held', async () => {
    const user = userEvent.setup();
    const resizable = columns.map((column) => {
      return {
        ...column,
        width: '10rem',
        resizable: true,
      };
    });

    render(
      <Table
        columns={resizable}
        rows={rows}
        rowKey={rowKey}
        layout="fixed"
        onColumnResize={vi.fn()}
      />,
    );
    await user.pointer({
      keys: '[MouseLeft>]',
      target: screen.getByRole('button', { name: 'Resize column' }),
    });

    expect(screen.getByRole('table').getAttribute('data-resizing')).toBe('');
  });
});
