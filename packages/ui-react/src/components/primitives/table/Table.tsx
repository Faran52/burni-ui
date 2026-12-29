import { Loader } from '@composites/loader/Loader.tsx';
import { Pagination } from '@composites/pagination/Pagination.tsx';
import { useColumnResize } from '@hooks/useColumnResize.ts';
import { useScrollTabIndex } from '@hooks/useScrollTabIndex.ts';
import { useWindow } from '@hooks/useWindow.ts';
import {
  cx,
  dataAttr,
  flattenRows,
  flipRows,
  part,
  passthrough,
  type PassthroughProps,
  recordRows,
  reset,
  tableScrollMarker as scrollMarker,
  tableStyles as styles,
} from '@linteljs/design';
import { range } from 'es-toolkit';
import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';

import { TableBody } from './partials/TableBody.tsx';
import { TableHead } from './partials/TableHead.tsx';

export type SortDirection = 'ascending' | 'descending';

export type CellVariant = 'figure' | 'literal';

export interface RowRange {
  readonly start: number;
  readonly end: number;
}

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
  // Declared by the column, so a figure is a figure whichever caller draws it.
  readonly variant?: CellVariant | undefined;
  // Required by resizing and by virtualisation, both of which need `layout: 'fixed'`.
  readonly width?: string | undefined;
  readonly resizable?: boolean | undefined;
  readonly frozen?: boolean | undefined;
  // Return `undefined` to print nothing. Never a dash.
  readonly render: (row: Row) => ReactNode;
}

export interface TableProps<Row> extends PassthroughProps {
  readonly columns: readonly Column<Row>[];
  // Already ordered and already paged. The table renders what it is handed.
  readonly rows: readonly Row[];
  // Total rows when the caller holds one page. What it has not been handed draws as a placeholder.
  // Windows the rows instead of drawing them all. Needs a maxHeight, because that is the scroller.
  readonly async?: boolean | undefined;
  readonly count?: number | undefined;
  // Append paging, where nobody knows the total: the loader takes the row after the last one held
  // and the page replaces it. Reaching it is reported by `onRangeChange` like any other row.
  readonly hasMore?: boolean | undefined;
  readonly moreLabel?: string | undefined;
  // Which rows the window is showing. A caller holding a page fetches this range and hands the
  // rows back; until it does they draw as placeholders.
  readonly onRangeChange?: ((range: RowRange) => void)
    | undefined;
  // Identity, so a re-sort moves rows rather than rewriting them.
  readonly rowKey: (row: Row) => string;
  readonly sort?: SortState | undefined;
  // Omit it and no head is a button.
  readonly onSort?: ((key: string) => void)
    | undefined;
  readonly getChildren?: ((row: Row) => readonly Row[] | undefined)
    | undefined;
  // Controlled, like everything else here. Absent means every row is collapsed.
  readonly expanded?: ReadonlySet<string> | undefined;
  readonly onExpandedChange?: ((key: string, open: boolean) => void)
    | undefined;
  // Names the twisty, so a screen reader hears which row it opens rather than "expand".
  readonly expandLabel?: ((row: Row) => string)
    | undefined;
  // The caller feeds the width back as `Column.width`, the same shape sorting has.
  readonly onColumnResize?: ((key: string, width: number) => void)
    | undefined;
  readonly resizeLabel?: ((column: Column<Row>) => string)
    | undefined;
  // A refetch: dims the rows, spinner in the head, nothing unmounts. Not the same as `loading`.
  readonly busy?: boolean | undefined;
  readonly busyLabel?: string | undefined;
  // A first load: there is nothing to show yet, so this replaces the body with a Loader.
  readonly loading?: ReactNode;
  // Shown in place of rows. Says what was looked for, never "no data".
  readonly empty?: ReactNode;
  readonly layout?: 'auto' | 'fixed' | undefined;
  readonly maxHeight?: string | undefined;
  // Infinite windows the rows and loads more at the end; pages draws a Pagination in the footer.
  readonly paging?: 'infinite' | 'pages' | undefined;
  // Pages mode, the same shape Pagination takes: one-based, and `count` is the total rows.
  readonly page?: number | undefined;
  readonly pageSize?: number | undefined;
  readonly onPageChange?: ((page: number) => void)
    | undefined;
  readonly onPageSizeChange?: ((size: number) => void)
    | undefined;
  readonly pagingLabel?: string | undefined;
  readonly footer?: ReactNode;
  readonly className?: string | undefined;
}

const NONE: ReadonlySet<string> = new Set();

// A row of one line. measureElement corrects a nested row that has sprung open.
const ROW_ESTIMATE = 37;

const RESIZE_LABEL = (): string => {
  return 'Resize column';
};

const EXPAND_LABEL = (): string => {
  return 'Show rows';
};

export const Table = <Row,>({
  columns,
  rows,
  async = false,
  count,
  hasMore = false,
  moreLabel = 'Loading more',
  onRangeChange,
  rowKey,
  sort,
  onSort,
  getChildren,
  expanded = NONE,
  onExpandedChange,
  expandLabel,
  onColumnResize,
  resizeLabel,
  busy = false,
  busyLabel,
  loading,
  empty,
  layout = 'auto',
  maxHeight,
  paging,
  page = 1,
  pageSize = 25,
  onPageChange,
  onPageSizeChange,
  pagingLabel = 'Pages',
  footer,
  className,
  ...rest
}: TableProps<Row>): ReactNode => {
  const bodyRef = useRef<HTMLTableSectionElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const previousRef = useRef('');
  const loadedRef = useRef('');
  const scrollTabIndex = useScrollTabIndex(scrollRef);

  const nested = getChildren !== undefined;
  const flat = useMemo(() => {
    return flattenRows({
      rows,
      rowKey,
      getChildren,
      expanded,
    });
  }, [
    expanded,
    getChildren,
    rowKey,
    rows,
  ]);

  const pages = paging === 'pages';
  // In pages mode `count` is the paginator's total, not rows to hold places for.
  const held = Math.max(pages ? 0 : count ?? 0, flat.length);
  // The loader is a row, so the window measures and scrolls it like any other.
  const total = held + (hasMore ? 1 : 0);
  const present = useMemo(() => {
    return flat
      .map((entry) => {
        return entry.key;
      });
  }, [flat]);
  const keys = useMemo(() => {
    const key = [...present, ...range(present.length, total)
      .map((index) => {
        return `pending:${String(index)}`;
      })];

    return present.length >= total
      ? present
      : key;
  }, [present, total]);

  // Joined: a fresh array as a dep fires the effect every render.
  const order = useMemo(() => {
    return keys.join('\u0000');
  }, [keys]);
  // Every key closed off, so a list that only grew starts with the one before it.
  const loaded = useMemo(() => {
    return present
      .map((key) => {
        return `${key}\u0000`;
      })
      .join('');
  }, [present]);
  // Asked for, and with somewhere to scroll: a table you can count is cheaper drawn whole.
  const rowWindow = useWindow(keys, ROW_ESTIMATE, (async || paging === 'infinite') && maxHeight !== undefined);

  useEffect(() => {
    rowWindow.setScrollNode(scrollRef.current);
  }, [rowWindow]);

  useEffect(() => {
    if (rowWindow.active) {
      onRangeChange?.({
        start: rowWindow.start,
        end: rowWindow.reach,
      });
    }
  }, [
    onRangeChange,
    rowWindow.active,
    rowWindow.reach,
    rowWindow.start,
  ]);

  const {
    resizing,
    start,
    move,
    end,
  } = useColumnResize(onColumnResize);

  // Layout, not effect: after paint the row draws at its destination first, then jumps back.
  useLayoutEffect(() => {
    const before = previousRef.current;

    previousRef.current = order;

    // A set, because key-against-key is quadratic in the row count.
    const keys = order.split('\u0000');
    const seen = new Set(before.split('\u0000'));
    const reordered = before !== ''
      && before !== order
      && seen.size === keys.length
      && keys
        .every((key) => {
          return seen.has(key);
        });

    if (reordered) {
      flipRows(bodyRef.current);
    }
    else {
      recordRows(bodyRef.current);
    }
  }, [order]);

  // Before paint, or it undoes a scroll made in between. Rows added after the rest move nobody.
  useLayoutEffect(() => {
    const grown = loaded.startsWith(loadedRef.current);

    loadedRef.current = loaded;

    if (scrollRef.current !== null && !grown) {
      scrollRef.current.scrollTop = 0;
    }
  }, [loaded]);

  const rootProps = part(
    cx('ljd-table', className),
    styles.table,
    layout === 'fixed' && styles.fixedLayout,
    resizing !== undefined && styles.resizing,
  );
  const table = (
    <table
      {...rootProps}
      data-busy={dataAttr(busy)}
      data-resizing={dataAttr(resizing !== undefined)}
      data-layout={layout === 'fixed' ? 'fixed' : undefined}
      aria-rowcount={(pages ? count ?? total : total) + 1}
      {...passthrough(rest)}
    >
      <TableHead
        columns={columns}
        sort={sort}
        onSort={onSort}
        resizable={onColumnResize !== undefined}
        resizing={resizing}
        onResizeStart={start}
        onResizeMove={move}
        onResizeEnd={end}
        resizeLabel={resizeLabel ?? RESIZE_LABEL}
        sticky={maxHeight !== undefined}
        busy={busy}
        busyLabel={busyLabel}
        layout={layout}
      />
      <TableBody
        ref={bodyRef}
        columns={columns}
        rows={flat}
        total={total}
        held={held}
        moreLabel={hasMore ? moreLabel : undefined}
        window={rowWindow}
        expanded={expanded}
        onToggle={onExpandedChange}
        expandLabel={expandLabel ?? EXPAND_LABEL}
        nested={nested}
        loading={loading}
        empty={empty}
        busy={busy}
        layout={layout}
        offset={pages ? (page - 1) * pageSize : 0}
      />
    </table>
  );

  const scrollProps = part(
    'ljd-table__scroll',
    reset.focusRing,
    scrollMarker,
    styles.scroll,
    maxHeight !== undefined && styles.tableMax(maxHeight),
  );

  return (
    <>
      <div {...part('ljd-table__frame', styles.frame)}>
        {maxHeight === undefined
          ? table
          : (
              <div
                ref={scrollRef}
                tabIndex={scrollTabIndex}
                {...scrollProps}
                onScroll={(event) => {
                  // On the element, so a scroll frame re-renders nothing.
                  const el = event.currentTarget;

                  el.toggleAttribute('data-scrolled', el.scrollLeft > 0);
                  el.toggleAttribute('data-scrolled-y', el.scrollTop > 0);
                }}
              >
                {table}
              </div>
            )}
        {busy && busyLabel !== undefined && (
          <div {...part('ljd-table__busy', styles.busyLoader)}>
            <Loader label={busyLabel} />
          </div>
        )}
      </div>
      {(pages || footer !== undefined) && (
        <div {...part('ljd-table__foot', styles.foot)}>
          {pages && onPageChange !== undefined
            ? (
                <Pagination
                  page={page}
                  onPageChange={onPageChange}
                  count={count ?? flat.length}
                  pageSize={pageSize}
                  onPageSizeChange={onPageSizeChange}
                  label={pagingLabel}
                />
              )
            : footer}
        </div>
      )}
    </>
  );
};
