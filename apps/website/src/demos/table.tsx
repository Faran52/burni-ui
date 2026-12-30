import {
  type Column,
  Loader,
  type SortState,
  Stack,
  Status,
  Table,
} from '@burni-ui/react';
import { useState } from 'react';

interface Run {
  readonly id: string;
  readonly name: string;
  readonly state: 'success' | 'error';
  readonly seconds: number;
}

interface Folder {
  readonly id: string;
  readonly name: string;
  readonly size: string;
  readonly inside?: readonly Folder[];
}

const RUNS: readonly Run[] = [
  {
    id: 'a',
    name: 'Nightly build',
    state: 'success',
    seconds: 212,
  },
  {
    id: 'b',
    name: 'Release',
    state: 'error',
    seconds: 48,
  },
  {
    id: 'c',
    name: 'Docs',
    state: 'success',
    seconds: 31,
  },
];

const COLUMNS: readonly Column<Run>[] = [
  {
    key: 'name',
    header: 'Run',
    sortable: true,
    render: (run) => {
      return run.name;
    },
  },
  {
    key: 'state',
    header: 'Result',
    render: (run) => {
      return <Status tone={run.state}>{run.state === 'success' ? 'Passed' : 'Failed'}</Status>;
    },
  },
  {
    key: 'seconds',
    header: 'Seconds',
    align: 'end',
    variant: 'figure',
    sortable: true,
    render: (run) => {
      return run.seconds;
    },
  },
];

const rowKey = (run: Run) => {
  return run.id;
};

// Columns are data. Each one says how to draw its cell.
export const Basic = () => {
  return (
    <Table
      columns={COLUMNS}
      rows={RUNS}
      rowKey={rowKey}
    />
  );
};

// The table reports the sort and you order the rows, so it works the same against a server.
export const Sortable = () => {
  const [sort, setSort] = useState<SortState>({
    key: 'seconds',
    direction: 'ascending',
  });

  const rows = RUNS
    .toSorted((left, right) => {
      const order = sort.key === 'name' ? left.name.localeCompare(right.name) : left.seconds - right.seconds;

      return sort.direction === 'descending' ? -order : order;
    });

  const toggle = (key: string) => {
    const direction = sort.key === key && sort.direction === 'ascending' ? 'descending' : 'ascending';

    setSort({
      key,
      direction,
    });
  };

  return (
    <Table
      columns={COLUMNS}
      rows={rows}
      rowKey={rowKey}
      sort={sort}
      onSort={toggle}
    />
  );
};

// Say what is missing when there are no rows, and what is on its way while they load.
export const EmptyAndLoading = () => {
  return (
    <Stack gap="lg" align="stretch">
      <Table
        columns={COLUMNS}
        rows={[]}
        rowKey={rowKey}
        empty="No runs yet"
      />
      <Table
        columns={COLUMNS}
        rows={[]}
        rowKey={rowKey}
        loading={<Loader label="Loading runs" />}
      />
    </Stack>
  );
};

const FOLDERS: readonly Folder[] = [
  {
    id: 'src',
    name: 'src',
    size: '48 KB',
    inside: [{
      id: 'app',
      name: 'app.tsx',
      size: '6 KB',
    }, {
      id: 'site',
      name: 'site.css',
      size: '4 KB',
    }],
  },
  {
    id: 'readme',
    name: 'README.md',
    size: '2 KB',
  },
];
const FILE_COLUMNS: readonly Column<Folder>[] = [
  {
    key: 'name',
    header: 'Name',
    render: (folder) => {
      return folder.name;
    },
  },
  {
    key: 'size',
    header: 'Size',
    align: 'end',
    variant: 'figure',
    render: (folder) => {
      return folder.size;
    },
  },
];

const OPEN = new Set(['src']);

// Rows can hold rows. You keep which ones are open.
export const Tree = () => {
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(OPEN);

  const change = (key: string, open: boolean) => {
    const next = new Set(expanded);

    if (open) {
      next.add(key);
    }
    else {
      next.delete(key);
    }

    setExpanded(next);
  };

  return (
    <Table
      columns={FILE_COLUMNS}
      rows={FOLDERS}
      rowKey={(folder) => {
        return folder.id;
      }}
      getChildren={(folder) => {
        return folder.inside;
      }}
      expanded={expanded}
      onExpandedChange={change}
    />
  );
};

const MANY = Array.from({ length: 40 }, (_, index) => {
  const run: Run = {
    id: String(index),
    name: `Run ${String(index + 1)}`,
    state: 'success',
    seconds: index + 1,
  };

  return run;
});

// With a height of its own the rows scroll and the head stays.
export const StickyHead = () => {
  return (
    <Table
      columns={COLUMNS}
      rows={MANY}
      rowKey={rowKey}
      maxHeight="16rem"
    />
  );
};

const PAGE_SIZE = 5;

// You hand over one page of rows, and count says how many there are in all.
export const Pages = () => {
  const [page, setPage] = useState(1);
  const start = (page - 1) * PAGE_SIZE;
  return (
    <Table
      columns={COLUMNS}
      rows={MANY.slice(start, start + PAGE_SIZE)}
      rowKey={rowKey}
      paging="pages"
      count={MANY.length}
      page={page}
      pageSize={PAGE_SIZE}
      onPageChange={setPage}
    />
  );
};
