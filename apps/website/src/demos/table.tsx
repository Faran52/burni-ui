import {
  type Column,
  type SortState,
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

export const Empty = () => {
  return (
    <Table
      columns={COLUMNS}
      rows={[]}
      rowKey={rowKey}
      empty="No runs yet"
    />
  );
};
