import * as stylex from '@stylexjs/stylex';

import { Icon } from '@internal/icons/Icon.tsx';
import { reset } from '@internal/reset/Reset.stylex.ts';

import { styles } from '../Table.stylex.ts';

import type { ReactNode } from 'react';
import type { Column, SortState } from '../Table.tsx';

export interface TableHeadProps<Row> {
  readonly columns: readonly Column<Row>[];
  readonly sort: SortState | undefined;
  readonly onSort: ((key: string) => void)
    | undefined;
  readonly sticky: boolean;
  readonly layout: 'auto' | 'fixed';
}

export const TableHead = <Row,>({
  columns,
  sort,
  onSort,
  sticky,
  layout,
}: TableHeadProps<Row>): ReactNode => {
  return (
    <thead>
      <tr>
        {columns.map((column) => {
          const sorted = sort?.key === column.key ? sort.direction : undefined;
          const cellProps = stylex.props(
            styles.headCell,
            sticky && styles.headCellSticky,
            sorted !== undefined && styles.headCellSorted,
            layout === 'fixed' && styles.fixedCell,
            column.align === 'end' && styles.alignEnd,
            column.frozen === true && styles.frozenCell,
            column.frozen === true && styles.frozenHeadZIndex,
          );
          const sortButtonProps = stylex.props(
            reset.bareButton,
            reset.focusRing,
            styles.sortButton,
            sorted !== undefined && styles.sortButtonActive,
          );
          const sortIconClassName = stylex.props(
            styles.sortIcon,
            sorted !== undefined && styles.sortIconActive,
            sorted === 'descending' && styles.sortIconDescending,
          ).className;

          return (
            <th
              key={column.key}
              {...cellProps}
              data-align={column.align}
              data-frozen={column.frozen === true ? '' : undefined}
              aria-sort={sorted}
              style={column.width === undefined ? undefined : { width: column.width }}
            >
              {column.sortable === true && onSort !== undefined
                ? (
                    <button
                      type="button"
                      {...sortButtonProps}
                      onClick={() => {
                        onSort(column.key);
                      }}
                    >
                      {column.header}
                      <Icon name="sortArrow" className={sortIconClassName} />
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
