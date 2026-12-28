import {
  type Column,
  Loader,
  Pagination,
  type RowRange,
  type SortState,
  Status,
  Table,
  type TableProps,
  type Tone,
} from '@linteljs/design-react';
import {
  type FC,
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  MANY_SESSIONS,
  type Session,
  SESSIONS,
} from '../sessions.ts';

import type { Meta, StoryObj } from '@storybook/react-vite';

interface TableShellProps {
  readonly table: Omit<TableProps<Session>, 'columns' | 'rows' | 'rowKey'>;
}

type Story = StoryObj<typeof meta>;

const STATE_TONE: Readonly<Record<Session['state'], Tone>> = {
  ok: 'success',
  warn: 'warn',
  error: 'error',
};

const STATE_WORD: Readonly<Record<Session['state'], string>> = {
  ok: 'Indexed',
  warn: 'Partial',
  error: 'Failed',
};

const COLUMNS: readonly Column<Session>[] = [
  {
    key: 'agent',
    header: 'Agent',
    sortable: true,
    resizable: true,
    width: '16rem',
    render: (row) => {
      return row.agent;
    },
  },
  {
    key: 'turns',
    header: 'Turns',
    align: 'end',
    sortable: true,
    variant: 'figure',
    width: '7rem',
    render: (row) => {
      return row.turns.toLocaleString();
    },
  },
  {
    key: 'cost',
    header: 'Cost',
    align: 'end',
    variant: 'figure',
    width: '7rem',
    render: (row) => {
      return row.cost;
    },
  },
  {
    key: 'seen',
    header: 'Last seen',
    variant: 'literal',
    width: '9rem',
    render: (row) => {
      return row.seen;
    },
  },
  {
    key: 'state',
    header: 'State',
    width: '8rem',
    render: (row) => {
      return <Status tone={STATE_TONE[row.state]}>{STATE_WORD[row.state]}</Status>;
    },
  },
];

// A concrete instantiation, because Storybook reads the prop types off the component it is given.
const SessionTable: FC<TableProps<Session>> = Table;

const rowKey = (row: Session): string => {
  return row.id;
};

const getChildren = (row: Session): readonly Session[] | undefined => {
  return row.children;
};

const expandLabel = (row: Session): string => {
  return `Show sessions for ${row.agent}`;
};

const resizeLabel = (column: Column<Session>): string => {
  return `Resize ${column.key}`;
};

const Sortable: FC<TableShellProps> = ({ table }) => {
  const [sort, setSort] = useState<SortState>({
    key: 'turns',
    direction: 'descending',
  });

  const rows = useMemo(() => {
    const dir = sort.direction === 'ascending' ? 1 : -1;

    const sessions = [...SESSIONS];

    return sessions
      .sort((a, b) => {
        return sort.key === 'agent' ? a.agent.localeCompare(b.agent) * dir : (a.turns - b.turns) * dir;
      });
  }, [sort]);

  return (
    <Table
      {...table}
      columns={COLUMNS}
      rows={rows}
      rowKey={rowKey}
      sort={sort}
      onSort={(key) => {
        setSort((was) => {
          const nextSort: SortState = {
            key,
            direction: was.key === key && was.direction === 'descending' ? 'ascending' : 'descending',
          };

          return nextSort;
        });
      }}
    />
  );
};

const Nested: FC<TableShellProps> = ({ table }) => {
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => new Set(['cc']));

  return (
    <Table
      {...table}
      columns={COLUMNS}
      rows={SESSIONS}
      rowKey={rowKey}
      getChildren={getChildren}
      expanded={expanded}
      expandLabel={expandLabel}
      onExpandedChange={(key, open) => {
        setExpanded((was) => {
          const next = new Set(was);

          if (open) {
            next.add(key);
          }
          else {
            next.delete(key);
          }

          return next;
        });
      }}
    />
  );
};

const Resizable: FC<TableShellProps> = ({ table }) => {
  const [widths, setWidths] = useState<Readonly<Record<string, string>>>({});

  const columns = useMemo(() => {
    return COLUMNS
      .map((column) => {
        const sizedColumn = {
          ...column,
          width: widths[column.key] ?? column.width,
        };

        return sizedColumn;
      });
  }, [widths]);

  return (
    <Table
      {...table}
      columns={columns}
      rows={SESSIONS}
      rowKey={rowKey}
      layout="fixed"
      resizeLabel={resizeLabel}
      onColumnResize={(key, width) => {
        setWidths((was) => {
          const roundedWidth = String(Math.round(width));
          const nextWidths = {
            ...was,
            [key]: `${roundedWidth}px`,
          };

          return nextWidths;
        });
      }}
    />
  );
};

const PAGE_ROWS = 50;
const PAGE_MS = 700;
const CHUNK_ROWS = 30;
const CHUNK_MS = 800;
const HELD_LIMIT = 300;
const PAGER_ROWS = 25;
const FROZEN_ROWS = 60;

// A source holding one page at a time: the rows arrive a beat after the window asks for them.
const Windowed: FC<TableShellProps> = ({ table }) => {
  const [held, setHeld] = useState<Readonly<Record<number, Session>>>({});
  const askedRef = useRef(new Set<number>());

  const rows = useMemo(() => {
    const indexes = Object.keys(held).map(Number);
    const top = indexes.length === 0 ? -1 : Math.max(...indexes);

    return Array.from({ length: top + 1 }, (_, i) => {
      return held[i];
    })
      .filter((row) => {
        return row !== undefined;
      });
  }, [held]);

  const onRangeChange = useCallback(({ start, end }: RowRange) => {
    for (let page = Math.floor(start / PAGE_ROWS); page <= Math.floor(end / PAGE_ROWS); page += 1) {
      if (askedRef.current.has(page)) {
        continue;
      }

      askedRef.current.add(page);

      const first = page * PAGE_ROWS;

      setTimeout(() => {
        setHeld((was) => {
          const next = { ...was };

          for (let i = first; i < first + PAGE_ROWS && i < MANY_SESSIONS.length; i += 1) {
            const row = MANY_SESSIONS[i];

            if (row !== undefined) {
              next[i] = row;
            }
          }

          return next;
        });
      }, PAGE_MS);
    }
  }, []);

  return (
    <Table
      {...table}
      async
      columns={COLUMNS}
      rows={rows}
      count={MANY_SESSIONS.length}
      rowKey={rowKey}
      onRangeChange={onRangeChange}
      layout="fixed"
      maxHeight="26rem"
    />
  );
};

// The other paging shape: nobody knows the total, so reaching the loader row is the request.
// One data source behind both modes, so flipping `paging` is the only difference.
const Switchable: FC<TableShellProps> = ({ table }) => {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(PAGER_ROWS);
  const [held, setHeld] = useState(CHUNK_ROWS);
  const pendingRef = useRef(false);

  const onRangeChange = useCallback(({ end }: RowRange) => {
    if (pendingRef.current || end < held) {
      return;
    }

    pendingRef.current = true;

    setTimeout(() => {
      setHeld((was) => {
        return was + CHUNK_ROWS;
      });

      pendingRef.current = false;
    }, CHUNK_MS);
  }, [held]);

  const pages = table.paging === 'pages';

  return (
    <Table
      {...table}
      columns={COLUMNS}
      rows={pages ? MANY_SESSIONS.slice((page - 1) * size, page * size) : MANY_SESSIONS.slice(0, held)}
      rowKey={rowKey}
      count={pages ? MANY_SESSIONS.length : undefined}
      hasMore={!pages && held < HELD_LIMIT}
      moreLabel="Loading more sessions"
      onRangeChange={onRangeChange}
      page={page}
      pageSize={size}
      onPageChange={setPage}
      onPageSizeChange={setSize}
      pagingLabel="Sessions"
      layout="fixed"
      maxHeight="18rem"
    />
  );
};

const Appending: FC<TableShellProps> = ({ table }) => {
  const [held, setHeld] = useState(CHUNK_ROWS);
  const pendingRef = useRef(false);

  const onRangeChange = useCallback(({ end }: RowRange) => {
    if (pendingRef.current || end < held) {
      return;
    }

    pendingRef.current = true;

    setTimeout(() => {
      setHeld((was) => {
        return was + CHUNK_ROWS;
      });

      pendingRef.current = false;
    }, CHUNK_MS);
  }, [held]);

  return (
    <Table
      {...table}
      async
      columns={COLUMNS}
      rows={MANY_SESSIONS.slice(0, held)}
      rowKey={rowKey}
      hasMore={held < HELD_LIMIT}
      moreLabel="Loading more sessions"
      onRangeChange={onRangeChange}
      layout="fixed"
      maxHeight="18rem"
    />
  );
};

const Paged: FC<TableShellProps> = ({ table }) => {
  const [page, setPage] = useState(2);
  const [size, setSize] = useState(PAGER_ROWS);

  return (
    <Table
      {...table}
      columns={COLUMNS}
      rows={MANY_SESSIONS.slice((page - 1) * size, page * size)}
      rowKey={rowKey}
      layout="fixed"
      maxHeight="20rem"
      footer={(
        <Pagination
          page={page}
          onPageChange={setPage}
          count={MANY_SESSIONS.length}
          pageSize={size}
          onPageSizeChange={setSize}
          label="Sessions"
        />
      )}
    />
  );
};

const meta = {
  title: 'Primitives/Table',
  component: SessionTable,
  tags: ['autodocs'],

  args: {
    columns: COLUMNS,
    rows: SESSIONS,
    rowKey,
    async: false,
    hasMore: false,
    busy: false,
    layout: 'auto',
    moreLabel: 'Loading more',
  },

  argTypes: {
    async: {
      control: 'boolean',
      description: 'Windows the rows instead of drawing them all. Needs a maxHeight to scroll.',
    },
    count: {
      control: { type: 'number' },
      description: 'Total rows when the caller holds one page. The rest draw as placeholders.',
    },
    hasMore: {
      control: 'boolean',
      description: 'Append paging. The loader is the row after the last one held.',
    },
    moreLabel: { control: 'text' },
    busy: {
      control: 'boolean',
      description: 'A refetch: dims the rows, spinner in the head, nothing unmounts.',
    },
    busyLabel: { control: 'text' },
    layout: {
      control: 'inline-radio',
      options: ['auto', 'fixed'],
      description: 'Fixed is required by resizing and by virtualisation.',
    },
    maxHeight: { control: 'text' },
    empty: {
      control: 'text',
      description: 'Says what was looked for, never "no data".',
    },
    loading: {
      description: 'A first load: replaces the body, because there is nothing to show yet.',
      table: { disable: true },
    },
    columns: { table: { disable: true } },
    rows: { table: { disable: true } },
    rowKey: { table: { disable: true } },
    footer: { table: { disable: true } },
    sort: { table: { disable: true } },
    onSort: { table: { disable: true } },
    getChildren: { table: { disable: true } },
    expanded: { table: { disable: true } },
    onExpandedChange: { table: { disable: true } },
    expandLabel: { table: { disable: true } },
    onColumnResize: { table: { disable: true } },
    onRangeChange: { table: { disable: true } },
    resizeLabel: { table: { disable: true } },
  },
} satisfies Meta<typeof SessionTable>;

export default meta;

export const Playground: Story = {};

export const Sorting: Story = {
  render: (args) => {
    return <Sortable table={args} />;
  },
};

export const NestedRows: Story = {
  render: (args) => {
    return <Nested table={args} />;
  },
};

export const ResizableColumns: Story = {
  render: (args) => {
    return <Resizable table={args} />;
  },
};

export const FrozenColumn: Story = {
  args: {
    layout: 'fixed',
    maxHeight: '20rem',
    columns: COLUMNS
      .map((column, index) => {
        const nextColumn = {
          ...column,
          frozen: true,
        };

        return index === 0
          ? nextColumn
          : column;
      }),
    rows: MANY_SESSIONS.slice(0, FROZEN_ROWS),
  },
};

export const Busy: Story = {
  args: {
    busy: true,
    busyLabel: 'Refetching sessions',
  },
};

export const Loading: Story = {
  args: {
    rows: [],
    loading: <Loader label="Reading session history" />,
  },
};

export const Empty: Story = {
  args: {
    rows: [],
    empty: 'No sessions match "codex".',
  },
};

export const WithFooter: Story = {
  render: (args) => {
    return <Paged table={args} />;
  },
};

export const Virtualised: Story = {
  render: (args) => {
    return <Windowed table={args} />;
  },
};

export const AppendPaging: Story = {
  render: (args) => {
    return <Appending table={args} />;
  },
};

export const Paging: Story = {
  args: { paging: 'infinite' },
  argTypes: {
    paging: {
      control: 'inline-radio',
      options: ['infinite', 'pages'],
      description: 'Infinite windows the rows and loads more at the end; pages draws a Pagination in the footer.',
    },
  },
  render: (args) => {
    return <Switchable table={args} />;
  },
};
