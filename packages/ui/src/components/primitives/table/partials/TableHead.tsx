import { Icon } from '@internal/icons/Icon.tsx';

import type { ReactNode } from 'react';
import type { Column, SortState } from '../Table.tsx';

export interface TableHeadProps<Row> {
  readonly columns: readonly Column<Row>[];
  readonly sort: SortState | undefined;
  readonly onSort: ((key: string) => void)
    | undefined;
}

export const TableHead = <Row,>({
  columns,
  sort,
  onSort,
}: TableHeadProps<Row>): ReactNode => {
  return (
    <thead>
      <tr>
        {columns.map((column) => {
          const sorted = sort?.key === column.key ? sort.direction : undefined;

          return (
            <th
              key={column.key}
              data-align={column.align}
              data-frozen={column.frozen === true ? '' : undefined}
              aria-sort={sorted}
              style={column.width === undefined ? undefined : { width: column.width }}
            >
              {column.sortable === true && onSort !== undefined
                ? (
                    <button
                      type="button"
                      className="lnt-table__sort"
                      onClick={() => {
                        onSort(column.key);
                      }}
                    >
                      {column.header}
                      <Icon name="sortArrow" />
                    </button>
                  )
                : column.header}
            </th>
          );
        })}
      </tr>
    </thead>
  );
};
