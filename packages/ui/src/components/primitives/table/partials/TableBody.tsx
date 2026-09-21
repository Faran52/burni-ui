import * as stylex from '@stylexjs/stylex';

import { cx } from '@utils/propsUtils.ts';

import { rowMarker, styles } from '../Table.stylex.ts';

import type {
  CSSProperties,
  ReactNode,
  Ref,
} from 'react';
import type { Column } from '../Table.tsx';

export interface TableBodyProps<Row> {
  readonly ref: Ref<HTMLTableSectionElement>;
  readonly columns: readonly Column<Row>[];
  readonly rows: readonly Row[];
  readonly rowKey: (row: Row) => string;
  readonly loading: ReactNode | undefined;
  readonly empty: ReactNode | undefined;
  readonly busy: boolean;
  readonly layout: 'auto' | 'fixed';
}

export const TableBody = <Row,>({
  ref,
  columns,
  rows,
  rowKey,
  loading,
  empty,
  busy,
  layout,
}: TableBodyProps<Row>): ReactNode => {
  const bodyProps = stylex.props(busy && styles.busyBody);

  if (loading !== undefined) {
    const firstLoadProps = stylex.props(styles.firstLoad);

    return (
      <tbody ref={ref} {...bodyProps}>
        <tr>
          <td
            {...firstLoadProps}
            className={cx('lnt-table__first-load', firstLoadProps.className)}
            colSpan={columns.length}
          >
            {loading}
          </td>
        </tr>
      </tbody>
    );
  }

  if (rows.length === 0) {
    const emptyProps = stylex.props(styles.empty);

    return (
      <tbody ref={ref} {...bodyProps}>
        <tr>
          {/* The head stays: removing it makes the empty state look like a different component. */}
          <td
            {...emptyProps}
            className={cx('lnt-table__empty', emptyProps.className)}
            colSpan={columns.length}
          >
            {empty}
          </td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody ref={ref} {...bodyProps}>
      {rows.map((row, index) => {
        const isLast = index === rows.length - 1;
        const rowProps = stylex.props(styles.row, rowMarker);

        return (
          <tr
            key={rowKey(row)}
            data-arriving
            {...rowProps}
            style={{ '--lnt-row-i': index } as CSSProperties}
          >
            {columns.map((column, cell) => {
              const cellProps = stylex.props(
                styles.cell,
                cell === 0 && styles.cellFirst,
                cell === columns.length - 1 && styles.cellLast,
                isLast && styles.cellNoBorder,
                cell === 0 && styles.subject,
                column.align === 'end' && styles.alignEnd,
                layout === 'fixed' && styles.fixedCell,
                column.frozen === true && styles.frozenCell,
              );

              return (
                <td
                  key={column.key}
                  {...cellProps}
                  className={cx(cell === 0 && 'lnt-table__subject', cellProps.className)}
                  data-align={column.align}
                  data-frozen={column.frozen === true ? '' : undefined}
                >
                  {column.render(row)}
                </td>
              );
            })}
          </tr>
        );
      })}
    </tbody>
  );
};
