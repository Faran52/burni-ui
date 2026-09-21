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
}

export const TableBody = <Row,>({
  ref,
  columns,
  rows,
  rowKey,
  loading,
  empty,
}: TableBodyProps<Row>): ReactNode => {
  if (loading !== undefined) {
    return (
      <tbody ref={ref}>
        <tr>
          <td className="lnt-table__first-load" colSpan={columns.length}>{loading}</td>
        </tr>
      </tbody>
    );
  }

  if (rows.length === 0) {
    return (
      <tbody ref={ref}>
        <tr>
          {/* The head stays: removing it makes the empty state look like a different component. */}
          <td className="lnt-table__empty" colSpan={columns.length}>{empty}</td>
        </tr>
      </tbody>
    );
  }

  return (
    <tbody ref={ref}>
      {rows.map((row, index) => {
        return (
          <tr
            key={rowKey(row)}
            data-arriving
            style={{ '--lnt-row-i': index } as CSSProperties}
          >
            {columns.map((column, cell) => {
              return (
                <td
                  key={column.key}
                  className={cell === 0 ? 'lnt-table__subject' : undefined}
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
