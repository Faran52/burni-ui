import {
  Loader,
  Pagination,
  Status,
  Table,
} from '@linteljs/design-react';
import {
  useCallback,
  useMemo,
  useRef,
  useState,
} from 'react';

import { AGENT_NAMES } from '../constants.ts';

import type {
  Column,
  RowRange,
  SortState,
  TableProps,
  Tone,
} from '@linteljs/design-react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { FC } from 'react';

interface Session {
  readonly id: string;
  readonly agent: string;
  readonly turns: number;
  readonly cost: string;
  readonly seen: string;
  readonly state: 'ok' | 'warn' | 'error';
  readonly children?: readonly Session[] | undefined;
}

interface TableShellProps {
  readonly table: Omit<TableProps<Session>, 'columns' | 'rows' | 'rowKey'>;
}

type Story = StoryObj<typeof meta>;

const STATES = ['ok', 'warn', 'error'] as const;

const SESSIONS: readonly Session[] = [
  {
    id: 'cc',
    agent: 'Claude Code',
    turns: 1284,
    cost: '$412.90',
    seen: '2026-09-22',
    state: 'ok',
    children: [
      {
        id: 'cc-1',
        agent: 'Refactor the settings panel',
        turns: 48,
        cost: '$3.40',
        seen: '09:14',
        state: 'ok',
      },
      {
        id: 'cc-2',
        agent: 'Port the design system',
        turns: 211,
        cost: '$18.02',
        seen: '11:37',
        state: 'warn',
      },
    ],
  },
  {
    id: 'cx',
    agent: 'Codex',
    turns: 337,
    cost: '$88.14',
    seen: '2026-09-21',
    state: 'warn',
  },
  {
    id: 'cu',
    agent: 'Cursor',
    turns: 96,
    cost: '$12.80',
    seen: '2026-09-19',
    state: 'error',
  },
];

const MANY_SESSIONS: readonly Session[] = Array.from({ length: 5000 }, (_, i) => {
  return {
    id: `s${String(i)}`,
    agent: `${AGENT_NAMES[i % AGENT_NAMES.length] ?? 'Agent'} #${String(i)}`,
    turns: (i * 37) % 2400,
    cost: `$${String(((i * 13) % 900) + 1)}.${String((i * 7) % 90).padStart(2, '0')}`,
    seen: `2026-09-${String((i % 28) + 1).padStart(2, '0')}`,
    state: STATES[i % 3] ?? 'ok',
  };
});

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

    return [...SESSIONS].sort((a, b) => {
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
          return {
            key,
            direction: was.key === key && was.direction === 'descending' ? 'ascending' : 'descending',
          };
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
    return COLUMNS.map((column) => {
      return {
        ...column,
        width: widths[column.key] ?? column.width,
      };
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
          return {
            ...was,
            [key]: `${String(Math.round(width))}px`,
          };
        });
      }}
    />
  );
};

// A source holding one page at a time: the rows arrive a beat after the window asks for them.
const Windowed: FC<TableShellProps> = ({ table }) => {
  const [held, setHeld] = useState<Readonly<Record<number, Session>>>({});
  const askedRef = useRef(new Set<number>());

  const rows = useMemo(() => {
    const indexes = Object.keys(held).map(Number);
    const top = indexes.length === 0 ? -1 : Math.max(...indexes);

    return Array.from({ length: top + 1 }, (_, i) => {
      return held[i];
    }).filter((row) => {
      return row !== undefined;
    });
  }, [held]);

  const onRangeChange = useCallback(({ start, end }: RowRange) => {
    for (let page = Math.floor(start / 50); page <= Math.floor(end / 50); page += 1) {
      if (askedRef.current.has(page)) {
        continue;
      }

      askedRef.current.add(page);
      const first = page * 50;

      setTimeout(() => {
        setHeld((was) => {
          const next = { ...was };

          for (let i = first; i < first + 50 && i < MANY_SESSIONS.length; i += 1) {
            const row = MANY_SESSIONS[i];

            if (row !== undefined) {
              next[i] = row;
            }
          }

          return next;
        });
      }, 700);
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
  const [size, setSize] = useState(25);
  const [held, setHeld] = useState(30);
  const pendingRef = useRef(false);

  const onRangeChange = useCallback(({ end }: RowRange) => {
    if (pendingRef.current || end < held) {
      return;
    }

    pendingRef.current = true;
    setTimeout(() => {
      setHeld((was) => {
        return was + 30;
      });
      pendingRef.current = false;
    }, 800);
  }, [held]);

  const pages = table.paging === 'pages';

  return (
    <Table
      {...table}
      columns={COLUMNS}
      rows={pages ? MANY_SESSIONS.slice((page - 1) * size, page * size) : MANY_SESSIONS.slice(0, held)}
      rowKey={rowKey}
      count={pages ? MANY_SESSIONS.length : undefined}
      hasMore={!pages && held < 300}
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
  const [held, setHeld] = useState(30);
  const pendingRef = useRef(false);

  const onRangeChange = useCallback(({ end }: RowRange) => {
    if (pendingRef.current || end < held) {
      return;
    }

    pendingRef.current = true;
    setTimeout(() => {
      setHeld((was) => {
        return was + 30;
      });
      pendingRef.current = false;
    }, 800);
  }, [held]);

  return (
    <Table
      {...table}
      async
      columns={COLUMNS}
      rows={MANY_SESSIONS.slice(0, held)}
      rowKey={rowKey}
      hasMore={held < 300}
      moreLabel="Loading more sessions"
      onRangeChange={onRangeChange}
      layout="fixed"
      maxHeight="18rem"
    />
  );
};

const Paged: FC<TableShellProps> = ({ table }) => {
  const [page, setPage] = useState(2);
  const [size, setSize] = useState(25);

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
    columns: COLUMNS.map((column, index) => {
      return index === 0
        ? {
            ...column,
            frozen: true,
          }
        : column;
    }),
    rows: MANY_SESSIONS.slice(0, 60),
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
