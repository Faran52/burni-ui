import { collapse as COLLAPSE, stagger as STAGGER } from '@linteljs/tokens';
import {
  ariaAttr,
  cx,
  dataAttr,
  part,
  reset,
  tableRowMarker as rowMarker,
  tableStyles as styles,
  tableVars as vars,
  travel,
} from '@linteljs/ui';
import { partition } from 'es-toolkit';
import { useLayoutEffect, useRef } from 'react';

import { Skeleton } from '@primitives/skeleton/Skeleton.tsx';
import { Spinner } from '@primitives/spinner/Spinner.tsx';

import { Icon } from '@internal';

import type { RowWindow } from '@hooks/useRowWindow.ts';
import type { FlatRow } from '@linteljs/ui';
import type { ReactNode, RefObject } from 'react';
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
  readonly layout: 'auto' | 'fixed';
  readonly window: RowWindow;
  // Rows the caller has, plus the ones it has said exist but has not fetched.
  readonly total: number;
  readonly held: number;
  readonly moreLabel: string | undefined;
}

interface TwistyProps {
  readonly leaf: boolean;
  readonly open: boolean;
  readonly label: string;
  readonly onToggle: (() => void)
    | undefined;
}

const VARIANT = {
  figure: styles.figure,
  literal: styles.literal,
} as const;

const Twisty = ({
  leaf,
  open,
  label,
  onToggle,
}: TwistyProps): ReactNode => {
  return (
    <button
      type="button"
      aria-expanded={leaf ? undefined : open}
      aria-label={leaf ? undefined : label}
      aria-hidden={ariaAttr(leaf)}
      tabIndex={leaf ? -1 : undefined}
      data-leaf={dataAttr(leaf)}
      onClick={leaf ? undefined : onToggle}
      {...part(
        'lnt-table__twisty',
        reset.bareButton,
        reset.focusRing,
        styles.twisty,
        leaf && styles.twistyLeaf,
      )}
    >
      {/* Rendered for a leaf too, and hidden by `visibility`. An empty inline box takes its
          baseline from its bottom edge rather than from text inside it, so dropping the glyph
          drops the whole button below the baseline and makes a leaf row two pixels taller. */}
      <Icon name="chevronRight" size={12} />
    </button>
  );
};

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
}: TableBodyProps<Row>): ReactNode => {
  const bodyProps = part('lnt-table__body', busy && styles.busyBody);
  const openRef = useRef(new Map<string, boolean>());

  // Each child springs its own height, staggered in reading order opening and in reverse closing,
  // so a list peels away from the row that owns it rather than all of it landing at once.
  useLayoutEffect(() => {
    const body = ref.current;

    if (body === null) {
      return;
    }

    const seen = openRef.current;
    const changed = rows.filter((entry) => {
      return entry.parent !== undefined && seen.get(entry.key) !== entry.open;
    });

    // Rewritten rather than added to, so a row that leaves the table leaves the map with it.
    seen.clear();

    for (const entry of rows) {
      seen.set(entry.key, entry.open);
    }

    const [opening, closing] = partition(changed, (entry) => {
      return entry.open;
    });

    closing.reverse();

    for (const [index, entry] of [...opening, ...closing].entries()) {
      const element = body.querySelector<HTMLTableRowElement>(`[data-key="${CSS.escape(entry.key)}"]`);

      if (element !== null) {
        travel(element, {
          reference: vars['--lnt-row-open'],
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
              loading === undefined ? 'lnt-table__empty' : 'lnt-table__first-load',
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

  const spacer = (height: number, side: string): ReactNode => {
    return (
      <tr aria-hidden="true">
        <td
          {...part('lnt-table__spacer', styles.spacer)}
          colSpan={columns.length}
          data-side={side}
          style={{ height: `${String(height)}px` }}
        />
      </tr>
    );
  };

  const visible = window.active
    ? window.items.map((item) => {
        return {
          entry: rows[item.index],
          index: item.index,
        };
      })
    : rows.map((entry, index) => {
        return {
          entry,
          index,
        };
      });

  return (
    <tbody ref={ref} {...bodyProps}>
      {window.active && window.before > 0 && spacer(window.before, 'before')}
      {visible.map(({ entry, index }, position) => {
        if (entry === undefined && moreLabel !== undefined && index >= held) {
          return (
            <tr
              key="loading-more"
              ref={window.active ? window.measure : undefined}
              data-index={index}
              data-loading=""
              aria-rowindex={index + 2}
              {...part('lnt-table__row', styles.row)}
            >
              <td {...part('lnt-table__more', styles.cell, styles.loading)} colSpan={columns.length}>
                <Spinner size="sm" />
                {moreLabel}
              </td>
            </tr>
          );
        }

        if (entry === undefined) {
          return (
            <tr
              key={`pending:${String(index)}`}
              ref={window.active ? window.measure : undefined}
              data-index={index}
              data-pending=""
              aria-rowindex={index + 2}
              {...part('lnt-table__row', styles.row)}
            >
              {columns.map((column, cell) => {
                return (
                  <td
                    key={column.key}
                    {...part(
                      'lnt-table__cell',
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
                    {/* A percentage, not a measure: an intrinsic width inside a cell is part of
                        what sizes that cell, so a bar wider than its column widens the table. */}
                    <Skeleton
                      width="62%"
                      className="lnt-table__pending"
                      style={column.align === 'end' ? styles.pendingEnd : undefined}
                    />
                  </td>
                );
              })}
            </tr>
          );
        }

        const isLast = index === total - 1;
        const child = entry.parent !== undefined;
        const rowProps = part(
          'lnt-table__row',
          styles.row,
          styles.rowEnter,
          rowMarker,
          child && styles.openable,
        );

        return (
          <tr
            key={entry.key}
            ref={window.active ? window.measure : undefined}
            data-index={index}
            data-key={entry.key}
            data-depth={nested ? entry.depth : undefined}
            data-open={dataAttr(child && entry.open)}
            aria-rowindex={index + 2}
            {...rowProps}
            style={{
              // The position in the window, not the row number: a stagger keyed on index 4,999
              // delays that row by 140 seconds, and `backwards` holds it invisible until then.
              '--lnt-row-i': window.active ? position : index,
              '--lnt-row-depth': entry.depth,
            }}
          >
            {columns.map((column, cell) => {
              const subject = cell === 0;
              const cellProps = part(
                cx('lnt-table__cell', subject && 'lnt-table__subject'),
                styles.cell,
                subject && styles.cellFirst,
                cell === columns.length - 1 && styles.cellLast,
                isLast && styles.cellNoBorder,
                subject && styles.subject,
                subject && entry.depth > 0 && styles.subjectNested,
                column.variant !== undefined && VARIANT[column.variant],
                column.align === 'end' && styles.alignEnd,
                layout === 'fixed' && styles.fixedCell,
                column.frozen === true && styles.frozenCell,
                child && styles.childCell,
              );

              const content = (
                <>
                  {subject && nested && (
                    <Twisty
                      leaf={!entry.hasChildren}
                      open={expanded.has(entry.key)}
                      label={expandLabel(entry.row)}
                      onToggle={onToggle === undefined
                        ? undefined
                        : () => {
                            onToggle(entry.key, !expanded.has(entry.key));
                          }}
                    />
                  )}
                  {column.render(entry.row)}
                </>
              );

              return (
                <td
                  key={column.key}
                  {...cellProps}
                  data-align={column.align}
                  data-frozen={dataAttr(column.frozen)}
                >
                  {/* The box is what has a height to animate: a `<td>` does not, and a `<tr>`
                      does not either. The twisty goes inside it rather than beside it, because
                      a 16px control left outside holds the row open at 17px when it collapses. */}
                  {child
                    ? (
                        <span {...part('lnt-table__box', styles.childBox)}>{content}</span>
                      )
                    : (
                        <>{content}</>
                      )}
                </td>
              );
            })}
          </tr>
        );
      })}
      {window.active && window.after > 0 && spacer(window.after, 'after')}
    </tbody>
  );
};
