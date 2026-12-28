import { Icon } from '@internal';
import {
  dataAttr,
  part,
  reset,
  tableStyles as styles,
} from '@linteljs/design';

import { Spinner } from '../../spinner/Spinner.tsx';

import type { PointerEvent, ReactNode } from 'react';
import type { Column, SortState } from '../Table.tsx';

export interface TableHeadProps<Row> {
  readonly columns: readonly Column<Row>[];
  readonly sort: SortState | undefined;
  readonly onSort: ((key: string) => void)
    | undefined;
  readonly resizable: boolean;
  readonly resizing: string | undefined;
  readonly onResizeStart: (key: string, event: PointerEvent<HTMLElement>) => void;
  readonly onResizeMove: (event: PointerEvent<HTMLElement>) => void;
  readonly onResizeEnd: () => void;
  readonly resizeLabel: (column: Column<Row>) => string;
  readonly sticky: boolean;
  readonly busy: boolean;
  readonly busyLabel: string | undefined;
  readonly layout: 'auto' | 'fixed';
}

interface HeadCellProps<Row> extends TableHeadProps<Row> {
  readonly column: Column<Row>;
  readonly last: boolean;
}

interface SortLabelProps<Row> {
  readonly column: Column<Row>;
  readonly sorted: SortState['direction'] | undefined;
  readonly onSort: ((key: string) => void)
    | undefined;
}

const SortLabel = <Row,>({
  column,
  sorted,
  onSort,
}: SortLabelProps<Row>): ReactNode => {
  const sort = column.sortable === true ? onSort : undefined;
  const icon = part(
    'ljd-table__sort-icon',
    styles.sortIcon,
    sorted !== undefined && styles.sortIconActive,
    sorted === 'descending' && styles.sortIconDescending,
  );

  // Omit onSort and no head is a button: a control that does nothing is worse than a label.
  return sort !== undefined
    ? (
        <button
          type="button"
          {...part(
            'ljd-table__sort',
            reset.bareButton,
            reset.focusRing,
            styles.sortButton,
            sorted !== undefined && styles.sortButtonActive,
          )}
          onClick={() => {
            sort(column.key);
          }}
        >
          {column.header}
          <Icon
            name="sortArrow"
            size={11}
            className={icon.className}
          />
        </button>
      )
    : column.header;
};

const HeadCell = <Row,>({
  column,
  last,
  sort,
  onSort,
  resizable,
  resizing,
  onResizeStart,
  onResizeMove,
  onResizeEnd,
  resizeLabel,
  sticky,
  busy,
  busyLabel,
  layout,
}: HeadCellProps<Row>): ReactNode => {
  const sorted = sort?.key === column.key ? sort.direction : undefined;
  // The last column gets no handle: it would drag against the table edge rather than a neighbour,
  // so it has nothing to trade width with. It carries the busy mark instead.
  const handle = resizable && column.resizable === true && !last;
  const mark = last && busy && busyLabel !== undefined;

  const cellProps = part(
    'ljd-table__head-cell',
    styles.headCell,
    sticky && styles.headCellSticky,
    sticky && styles.headCellScrolled,
    sorted !== undefined && styles.headCellSorted,
    layout === 'fixed' && styles.fixedCell,
    column.align === 'end' && styles.alignEnd,
    column.frozen === true && styles.frozenCell,
    column.frozen === true && styles.frozenHeadZIndex,
  );

  const style = { width: column.width };

  return (
    <th
      {...cellProps}
      data-align={column.align}
      data-frozen={dataAttr(column.frozen)}
      aria-sort={sorted}
      style={column.width === undefined ? undefined : style}
    >
      <SortLabel
        column={column}
        sorted={sorted}
        onSort={onSort}
      />

      {handle && (
        <button
          type="button"
          aria-label={resizeLabel(column)}
          data-active={dataAttr(resizing === column.key)}
          onPointerDown={(event) => {
            onResizeStart(column.key, event);
          }}
          onPointerMove={onResizeMove}
          onPointerUp={onResizeEnd}
          onPointerCancel={onResizeEnd}
          {...part(
            'ljd-table__resize',
            reset.bareButton,
            styles.resize,
            resizing === column.key && styles.resizeLit,
          )}
        />
      )}

      {mark && (
        <span aria-hidden="true" {...part('ljd-table__loading', styles.loading)}>
          <Spinner size="sm" />
          {busyLabel}
        </span>
      )}
    </th>
  );
};

export const TableHead = <Row,>(props: TableHeadProps<Row>): ReactNode => {
  return (
    <thead>
      <tr>
        {props.columns
          .map((column, index) => {
            return (
              <HeadCell
                key={column.key}
                {...props}
                column={column}
                last={index === props.columns.length - 1}
              />
            );
          })}
      </tr>
    </thead>
  );
};
