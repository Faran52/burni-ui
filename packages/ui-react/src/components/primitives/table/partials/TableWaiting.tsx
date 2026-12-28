import {
  dataAttr,
  part,
  tableStyles as styles,
} from '@linteljs/design';

import { Skeleton } from '../../skeleton/Skeleton.tsx';
import { Spinner } from '../../spinner/Spinner.tsx';

import type {
  FC,
  ReactNode,
  Ref,
} from 'react';
import type { Column } from '../Table.tsx';

interface WaitingProps<Row> {
  readonly columns: readonly Column<Row>[];
  readonly index: number;
  readonly layout: 'auto' | 'fixed';
  readonly measure: Ref<HTMLTableRowElement> | undefined;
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
  const spacerProps = part('ljd-table__spacer', styles.spacer, styles.spacerHeight(height));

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
}: WaitingProps<Row>): ReactNode => {
  return (
    <tr
      ref={measure}
      data-index={index}
      data-pending=""
      aria-rowindex={index + 2}
      {...part('ljd-table__row', styles.row)}
    >
      {columns
        .map((column, cell) => {
          return (
            <td
              key={column.key}
              {...part(
                'ljd-table__cell',
                styles.cell,
                cell === 0 && styles.cellFirst,
                cell === columns.length - 1 && styles.cellLast,
                // Without this a bar wider than its column widens the table itself.
                layout === 'fixed' && styles.fixedCell,
                column.align === 'end' && styles.alignEnd,
                column.frozen === true && styles.frozenCell,
              )}
              data-align={column.align}
              data-frozen={dataAttr(column.frozen)}
            >
              {/* A percentage, not a measure: an intrinsic width inside a cell is part of what
                sizes that cell, so a bar wider than its column widens the table. */}
              <Skeleton
                width="62%"
                className="ljd-table__pending"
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
      {...part('ljd-table__row', styles.row)}
    >
      <td {...part('ljd-table__more', styles.cell)} colSpan={columns.length}>
        <span {...part('ljd-table__more-label', styles.more)}>
          <Spinner size="sm" />
          {label}
        </span>
      </td>
    </tr>
  );
};
