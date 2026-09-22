import * as stylex from '@stylexjs/stylex';

import { cx } from '@utils/propsUtils.ts';

import { Spinner } from '@primitives/spinner/Spinner.tsx';

import { Icon, reset } from '@internal';

import { styles } from '../Table.stylex.ts';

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

const SortLabel = <Row,>({
  column,
  sorted,
  onSort,
}: {
  readonly column: Column<Row>;
  readonly sorted: SortState['direction'] | undefined;
  readonly onSort: ((key: string) => void)
    | undefined;
}): ReactNode => {
  const sort = column.sortable === true ? onSort : undefined;
  const buttonProps = stylex.props(
    reset.bareButton,
    reset.focusRing,
    styles.sortButton,
    sorted !== undefined && styles.sortButtonActive,
  );
  const iconClassName = stylex.props(
    styles.sortIcon,
    sorted !== undefined && styles.sortIconActive,
    sorted === 'descending' && styles.sortIconDescending,
  ).className;

  // Omit onSort and no head is a button: a control that does nothing is worse than a label.
  return sort !== undefined
    ? (
        <button
          type="button"
          {...buttonProps}
          className={cx('lnt-table__sort', buttonProps.className)}
          onClick={() => {
            sort(column.key);
          }}
        >
          {column.header}
          <Icon name="sortArrow" size={11} className={iconClassName} />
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

  const cellProps = stylex.props(
    styles.headCell,
    sticky && styles.headCellSticky,
    sticky && styles.headCellScrolled,
    sorted !== undefined && styles.headCellSorted,
    layout === 'fixed' && styles.fixedCell,
    column.align === 'end' && styles.alignEnd,
    column.frozen === true && styles.frozenCell,
    column.frozen === true && styles.frozenHeadZIndex,
  );
  const resizeProps = stylex.props(
    reset.bareButton,
    styles.resize,
    resizing === column.key && styles.resizeLit,
  );
  const loadingProps = stylex.props(styles.loading);

  return (
    <th
      {...cellProps}
      data-align={column.align}
      data-frozen={column.frozen === true ? '' : undefined}
      aria-sort={sorted}
      style={column.width === undefined ? undefined : { width: column.width }}
    >
      <SortLabel column={column} sorted={sorted} onSort={onSort} />

      {handle && (
        <button
          type="button"
          aria-label={resizeLabel(column)}
          data-active={resizing === column.key ? '' : undefined}
          onPointerDown={(event) => {
            onResizeStart(column.key, event);
          }}
          {...resizeProps}
          className={cx('lnt-table__resize', resizeProps.className)}
        />
      )}

      {mark && (
        <span {...loadingProps} className={cx('lnt-table__loading', loadingProps.className)}>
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
        {props.columns.map((column, index) => {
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
