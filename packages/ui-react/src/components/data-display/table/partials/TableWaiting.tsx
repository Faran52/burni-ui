import {
  dataAttr,
  part,
  tableStyles as styles,
} from '@burni-ui/design';

import { Skeleton } from '../../../feedback/skeleton/Skeleton.tsx';
import { Spinner } from '../../../feedback/spinner/Spinner.tsx';

import type {
  FC,
  ReactNode,
  Ref,
} from 'react';
import type { Column } from '../Table.tsx';

interface WaitingProps<Row> {
  readonly columns: readonly Column<Row>[];
  readonly index: number;
  readonly measure: Ref<HTMLTableRowElement> | undefined;
}

interface PendingProps<Row> extends WaitingProps<Row> {
  readonly layout: 'auto' | 'fixed' | undefined;
}

interface SpacerProps {
  readonly span: number;
  readonly height: number;
  readonly side: string;
}

interface MoreProps<Row> extends WaitingProps<Row> {
  readonly label: string;
}

// Holds the height of the rows outside the window. A table row cannot leave the table's layout.
export const TableSpacer: FC<SpacerProps> = ({
  span,
  height,
  side,
}) => {
  const spacerProps = part('burni-table__spacer', styles.spacer, styles.spacerHeight(height));

  return (
    <tr aria-hidden="true">
      <td
        {...spacerProps}
        colSpan={span}
        data-side={side}
      />
    </tr>
  );
};

/*
 * A row the caller has not been handed yet. One bar per column, standing where that column's
 * figure would stand, because a blank row reads as data that is missing rather than on its way.
 */
export const TablePendingRow = <Row,>({
  columns,
  index,
  layout,
  measure,
}: PendingProps<Row>): ReactNode => {
  return (
    <tr
      ref={measure}
      data-index={index}
      data-pending=""
      aria-rowindex={index + 2}
      {...part('burni-table__row', styles.row)}
    >
      {columns
        .map((column) => {
          return (
            <td
              key={column.key}
              {...part(
                'burni-table__cell',
                styles.cell,
                // Without this a bar wider than its column widens the table itself.
                layout === 'fixed' && styles.fixedCell,
                column.frozen === true && styles.frozenCell,
              )}
              data-align={column.align}
              data-frozen={dataAttr(column.frozen)}
            >
              {/* A percentage, not a measure: an intrinsic width inside a cell is part of what
                sizes that cell, so a bar wider than its column widens the table. */}
              <Skeleton
                width="62%"
                className="burni-table__pending"
                style={column.align === 'end' ? styles.pendingEnd : undefined}
              />
            </td>
          );
        })}
    </tr>
  );
};

// The row after the last one held. Reaching it is what asks for the next page.
export const TableMoreRow = <Row,>({
  columns,
  index,
  label,
  measure,
}: MoreProps<Row>): ReactNode => {
  return (
    <tr
      ref={measure}
      data-index={index}
      data-loading=""
      aria-rowindex={index + 2}
      {...part('burni-table__row', styles.row)}
    >
      <td {...part('burni-table__more', styles.cell)} colSpan={columns.length}>
        <span {...part('burni-table__more-label', styles.more)}>
          <Spinner size="sm" />
          {label}
        </span>
      </td>
    </tr>
  );
};
