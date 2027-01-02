import {
  type FlatRow,
  part,
  tableStyles as styles,
  tableVars as vars,
  travel,
} from '@burni-ui/design';
import { collapse as COLLAPSE, stagger as STAGGER } from '@burni-ui/tokens';
import { compact, partition } from 'es-toolkit';
import {
  type ReactNode,
  type RefObject,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { TableRow } from './TableRow.tsx';
import {
  TableMoreRow,
  TablePendingRow,
  TableSpacer,
} from './TableWaiting.tsx';

import type { Windowed } from '@hooks/useWindow.ts';
import type { Column } from '../Table.tsx';

export interface TableBodyProps<Row> {
  readonly ref: RefObject<HTMLTableSectionElement | null>;
  readonly columns: readonly Column<Row>[];
  readonly rows: readonly FlatRow<Row>[];
  readonly expanded: ReadonlySet<string>;
  readonly onToggle: ((key: string, open: boolean) => void)
    | undefined;
  readonly expandLabel: (row: Row) => string;
  readonly nested: boolean;
  readonly loading: ReactNode | undefined;
  readonly empty: ReactNode | undefined;
  readonly busy: boolean;
  readonly layout: 'auto' | 'fixed' | undefined;
  readonly window: Windowed;
  // Rows the caller has, plus the ones it has said exist but has not fetched.
  readonly total: number;
  readonly held: number;
  readonly moreLabel: string;
  // Rows before this page, so a row's index is its place in the whole set.
  readonly offset: number;
}

export const TableBody = <Row,>({
  ref,
  columns,
  rows,
  expanded,
  onToggle,
  expandLabel,
  nested,
  loading,
  empty,
  busy,
  layout,
  window,
  total,
  held,
  moreLabel,
  offset,
}: TableBodyProps<Row>): ReactNode => {
  const bodyProps = part('burni-table__body', styles.body, busy && styles.busyBody);
  const openRef = useRef<Map<string, boolean>>(undefined);
  const [firstRows] = useState(rows);
  const added = rows !== firstRows && !window.active;

  // Each child springs its own height, staggered in reading order opening and in reverse closing,
  // so a list peels away from the row that owns it rather than all of it landing at once.
  useLayoutEffect(() => {
    const seen = openRef.current;
    const changed = rows
      .filter((entry) => {
        return seen !== undefined && entry.parent !== undefined && (seen.get(entry.key) ?? false) !== entry.open;
      });

    // Built afresh, so a row that leaves the table leaves the map with it.
    openRef.current = new Map(rows
      .map((entry) => {
        const seenRow: readonly [string, boolean] = [entry.key, entry.open];

        return seenRow;
      }));

    const [opening, closing] = partition(changed, (entry) => {
      return entry.open;
    });

    closing.reverse();

    const moving = [...opening, ...closing];

    for (const body of compact([ref.current])) {
      for (const [index, entry] of moving.entries()) {
        const element = body.querySelector<HTMLTableRowElement>(`[data-key="${CSS.escape(entry.key)}"]`);

        travel(element, {
          reference: vars['--burni-row-open'],
          attribute: 'data-open',
          open: entry.open,
          spring: COLLAPSE,
          delay: index * STAGGER,
        });
      }
    }
  }, [ref, rows]);

  // The head stays in both: removing it makes the state look like a different component.
  const wholeRow = loading ?? (rows.length === 0 ? empty : undefined);

  if (wholeRow !== undefined) {
    return (
      <tbody ref={ref} {...bodyProps}>
        <tr>
          <td
            {...part(
              loading === undefined ? 'burni-table__empty' : 'burni-table__first-load',
              loading === undefined ? styles.empty : styles.firstLoad,
            )}
            colSpan={columns.length}
          >
            {wholeRow}
          </td>
        </tr>
      </tbody>
    );
  }

  const visible = window.active
    ? window.items
        .map((item) => {
          const virtualRow = {
            entry: rows[item.index],
            index: item.index,
          };

          return virtualRow;
        })
    : rows
        .map((entry, index) => {
          const indexedRow = {
            entry,
            index,
          };

          return indexedRow;
        });

  return (
    <tbody ref={ref} {...bodyProps}>
      {window.before > 0 && (
        <TableSpacer
          span={columns.length}
          height={window.before}
          side="before"
        />
      )}
      {visible
        .map(({ entry, index }) => {
          const measure = window.active ? window.measure : undefined;

          if (entry === undefined) {
            return index >= held
              ? (
                  <TableMoreRow
                    key="loading-more"
                    columns={columns}
                    index={index}
                    label={moreLabel}
                    measure={measure}
                  />
                )
              : (
                  <TablePendingRow
                    key={`pending:${String(index)}`}
                    columns={columns}
                    index={index}
                    layout={layout}
                    measure={measure}
                  />
                );
          }

          return (
            <TableRow
              key={entry.key}
              columns={columns}
              entry={entry}
              index={index}
              added={added}
              last={index === total - 1}
              nested={nested}
              expanded={expanded}
              onToggle={onToggle}
              expandLabel={expandLabel}
              layout={layout}
              measure={measure}
              offset={offset}
            />
          );
        })}
      {window.after > 0 && (
        <TableSpacer
          span={columns.length}
          height={window.after}
          side="after"
        />
      )}
    </tbody>
  );
};
