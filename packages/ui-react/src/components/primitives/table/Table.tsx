import {
  cx,
  dataAttr,
  flattenRows,
  flipRows,
  part,
  passthrough,
  tableScrollMarker as scrollMarker,
  tableStyles as styles,
} from '@linteljs/ui';
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';

import { useColumnResize } from '@hooks/useColumnResize.ts';

import { TableBody } from './partials/TableBody.tsx';
import { TableHead } from './partials/TableHead.tsx';

import type { PassthroughProps } from '@linteljs/ui';
import type { CSSProperties, ReactNode } from 'react';

export type SortDirection = 'ascending' | 'descending';

export type CellVariant = 'figure' | 'literal';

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
  // Mono and tabular. Declared by the column rather than marked up by whatever `render` returns,
  // so a figure is a figure whichever caller draws it.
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
  // Identity, so a re-sort moves rows rather than rewriting them.
  readonly rowKey: (row: Row) => string;
  readonly sort?: SortState | undefined;
  // Omit it and no head is a button.
  readonly onSort?: ((key: string) => void)
    | undefined;
  /**
   * Pass it and rows nest. Children are drawn as siblings one level deeper, which is what keeps
   * every level on the same column grid: a nested table has its own widths and lines up with
   * nothing.
   */
  readonly getChildren?: ((row: Row) => readonly Row[] | undefined)
    | undefined;
  // Controlled, like everything else here. Absent means every row is collapsed.
  readonly expanded?: ReadonlySet<string> | undefined;
  readonly onExpandedChange?: ((key: string, open: boolean) => void)
    | undefined;
  // Names the twisty, so a screen reader hears which row it opens rather than "expand".
  readonly expandLabel?: ((row: Row) => string)
    | undefined;
  /**
   * Reports the dragged width; the caller feeds it back as `Column.width`, the same shape sorting
   * has. Needs `layout: 'fixed'`, because `table-layout: auto` rescales every declared width and
   * silently undoes the drag.
   */
  readonly onColumnResize?: ((key: string, width: number) => void)
    | undefined;
  readonly resizeLabel?: ((column: Column<Row>) => string)
    | undefined;
  // A refetch: dims the rows, spinner in the head, nothing unmounts. Not the same as `loading`.
  readonly busy?: boolean | undefined;
  readonly busyLabel?: string | undefined;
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

const NONE: ReadonlySet<string> = new Set();

const RESIZE_LABEL = (): string => {
  return 'Resize column';
};

const EXPAND_LABEL = (): string => {
  return 'Show rows';
};

export const Table = <Row,>({
  columns,
  rows,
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
  footer,
  className,
  ...rest
}: TableProps<Row>): ReactNode => {
  const bodyRef = useRef<HTMLTableSectionElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const previousRef = useRef('');

  const nested = getChildren !== undefined;
  const flat = useMemo(() => {
    return flattenRows({
      rows,
      rowKey,
      getChildren,
      expanded,
    });
  }, [expanded, getChildren, rowKey, rows]);

  // Joined, so the effect below depends on the order itself rather than on an array whose
  // identity is new every render and fired it every render.
  const order = flat.map((entry) => {
    return entry.key;
  }).join('\u0000');
  const {
    resizing,
    start,
    move,
    end,
  } = useColumnResize(onColumnResize);

  /*
   * A layout effect, not an effect. `useEffect` runs after the browser has painted, so the row is
   * drawn once at its new position before the inverse transform lands and then jumps back to
   * animate from it. That one frame is the stutter. FLIP has to measure and invert between the
   * commit and the paint, which is the whole reason this hook exists.
   */
  useLayoutEffect(() => {
    const before = previousRef.current;

    previousRef.current = order;

    // The same rows in a different order. A set membership test, because comparing every key
    // against every other one is quadratic in the row count.
    const keys = order.split('\u0000');
    const seen = new Set(before.split('\u0000'));
    const reordered = before !== ''
      && before !== order
      && seen.size === keys.length
      && keys.every((key) => {
        return seen.has(key);
      });

    if (reordered && bodyRef.current !== null) {
      flipRows(bodyRef.current);
    }
  }, [order]);

  useEffect(() => {
    if (scrollRef.current !== null) {
      scrollRef.current.scrollTop = 0;
    }
  }, [rows]);

  const scroll = part('lnt-table__scroll', scrollMarker, styles.scroll);

  const table = (
    <table
      {...part(
        cx('lnt-table', className),
        styles.table,
        layout === 'fixed' && styles.fixedLayout,
        resizing !== undefined && styles.resizing,
      )}
      data-busy={dataAttr(busy)}
      data-resizing={dataAttr(resizing !== undefined)}
      data-layout={layout === 'fixed' ? 'fixed' : undefined}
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
        expanded={expanded}
        onToggle={onExpandedChange}
        expandLabel={expandLabel ?? EXPAND_LABEL}
        nested={nested}
        loading={loading}
        empty={empty}
        busy={busy}
        layout={layout}
      />
    </table>
  );

  return (
    <>
      {maxHeight === undefined
        ? table
        : (
            <div
              ref={scrollRef}
              {...scroll}
              style={{
                ...scroll.style,
                '--lnt-table-max': maxHeight,
              } as CSSProperties}
              onScroll={(event) => {
                // A sticky fill is earned by overlap; worn without one it reads as a patch.
                // Toggled on the element, so a scroll frame re-renders nothing.
                const el = event.currentTarget;

                el.toggleAttribute('data-scrolled', el.scrollLeft > 0);
                el.toggleAttribute('data-scrolled-y', el.scrollTop > 0);
              }}
            >
              {table}
            </div>
          )}
      {footer !== undefined && (
        <div {...part('lnt-table__foot', styles.foot)}>{footer}</div>
      )}
    </>
  );
};
