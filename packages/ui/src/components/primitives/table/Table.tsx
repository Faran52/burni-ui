import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef } from 'react';

import { flipRows } from '@utils/motionUtils.ts';
import { cx, passthrough } from '@utils/propsUtils.ts';

import { TableBody } from './partials/TableBody.tsx';
import { TableHead } from './partials/TableHead.tsx';
import { styles } from './Table.stylex.ts';

import type { PassthroughProps } from '@types';
import type { CSSProperties, ReactNode } from 'react';

export type SortDirection = 'ascending' | 'descending';

export interface SortState {
  readonly key: string;
  readonly direction: SortDirection;
}

export interface Column<Row> {
  readonly key: string;
  readonly header: ReactNode;
  // Figures right-align so digits line up down the column.
  readonly align?: 'start' | 'end' | undefined;
  readonly sortable?: boolean | undefined;
  // Required by resizing and by virtualisation, both of which need `layout: 'fixed'`.
  readonly width?: string | undefined;
  readonly frozen?: boolean | undefined;
  // Return `undefined` to print nothing. Never a dash.
  readonly render: (row: Row) => ReactNode;
}

export interface TableProps<Row> extends PassthroughProps {
  readonly columns: readonly Column<Row>[];
  // Already ordered and already paged. The table renders what it is handed.
  readonly rows: readonly Row[];
  // Identity, so a re-sort moves rows rather than rewriting them.
  readonly rowKey: (row: Row) => string;
  readonly sort?: SortState | undefined;
  // Omit it and no head is a button.
  readonly onSort?: ((key: string) => void)
    | undefined;
  // A refetch: dims the rows, spinner in the head, nothing unmounts. Not the same as `loading`.
  readonly busy?: boolean | undefined;
  // A first load: there is nothing to show yet, so this replaces the body with a Loader.
  readonly loading?: ReactNode | undefined;
  // Shown in place of rows. Says what was looked for, never "no data".
  readonly empty?: ReactNode | undefined;
  readonly layout?: 'auto' | 'fixed' | undefined;
  readonly maxHeight?: string | undefined;
  /**
   * A slot. The rule and the spacing are the table's; what goes in it is Pagination, which owns
   * the page, the page size and the range those two produce. A table holding any of them would
   * hold half a calculation whose other half lives in the control.
   */
  readonly footer?: ReactNode | undefined;
  readonly className?: string | undefined;
}

export const Table = <Row,>({
  columns,
  rows,
  rowKey,
  sort,
  onSort,
  busy = false,
  loading,
  empty,
  layout = 'auto',
  maxHeight,
  footer,
  className,
  ...rest
}: TableProps<Row>): ReactNode => {
  const bodyRef = useRef<HTMLTableSectionElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const previousRef = useRef<readonly string[]>([]);

  const keys = rows.map(rowKey);

  useEffect(() => {
    const before = previousRef.current;

    previousRef.current = keys;

    const reordered = before.length === keys.length
      && before.every((key) => {
        return keys.includes(key);
      })
      && before.some((key, index) => {
        return key !== keys[index];
      });

    if (reordered && bodyRef.current !== null) {
      flipRows(bodyRef.current);
    }
  }, [keys]);

  useEffect(() => {
    if (scrollRef.current !== null) {
      scrollRef.current.scrollTop = 0;
    }
  }, [rows]);

  const tableProps = stylex.props(styles.table, layout === 'fixed' && styles.fixedLayout);
  const footProps = stylex.props(styles.foot);
  const scrollProps = stylex.props(styles.scroll);

  const table = (
    <table
      {...tableProps}
      className={cx('lnt-table', tableProps.className, className)}
      data-busy={busy || undefined}
      data-layout={layout === 'fixed' ? 'fixed' : undefined}
      {...passthrough(rest)}
    >
      <TableHead
        columns={columns}
        sort={sort}
        onSort={onSort}
        sticky={maxHeight !== undefined}
        layout={layout}
      />
      <TableBody
        ref={bodyRef}
        columns={columns}
        rows={rows}
        rowKey={rowKey}
        loading={loading}
        empty={empty}
        busy={busy}
        layout={layout}
      />
    </table>
  );

  if (maxHeight === undefined) {
    return footer === undefined
      ? table
      : (
          <>
            {table}
            <div {...footProps} className={cx('lnt-table__foot', footProps.className)}>
              {footer}
            </div>
          </>
        );
  }

  return (
    <>
      <div
        ref={scrollRef}
        {...scrollProps}
        className={cx('lnt-table__scroll', scrollProps.className)}
        style={{
          ...scrollProps.style,
          '--lnt-table-max': maxHeight,
        } as CSSProperties}
        onScroll={(event) => {
        // A sticky fill is earned by overlap; worn without one it reads as a patch.
          const el = event.currentTarget;

          el.toggleAttribute('data-scrolled', el.scrollLeft > 0);
          el.toggleAttribute('data-scrolled-y', el.scrollTop > 0);
        }}
      >
        {table}
      </div>
      {footer !== undefined && (
        <div {...footProps} className={cx('lnt-table__foot', footProps.className)}>
          {footer}
        </div>
      )}
    </>
  );
};
