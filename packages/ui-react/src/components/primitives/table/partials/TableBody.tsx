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
import * as stylex from '@stylexjs/stylex';
import { partition } from 'es-toolkit';
import { useEffect, useRef } from 'react';

import { Icon } from '@internal';

import type { FlatRow } from '@linteljs/ui';
import type {
  CSSProperties,
  ReactNode,
  RefObject,
} from 'react';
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
}: TableBodyProps<Row>): ReactNode => {
  const bodyProps = stylex.props(busy && styles.busyBody);
  const openRef = useRef(new Map<string, boolean>());

  // Each child springs its own height, staggered in reading order opening and in reverse closing,
  // so a list peels away from the row that owns it rather than all of it landing at once.
  useEffect(() => {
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

  return (
    <tbody ref={ref} {...bodyProps}>
      {rows.map((entry, index) => {
        const isLast = index === rows.length - 1;
        const child = entry.parent !== undefined;
        const rowProps = stylex.props(styles.row, rowMarker, child && styles.openable);

        return (
          <tr
            key={entry.key}
            data-arriving
            data-key={entry.key}
            data-depth={nested ? entry.depth : undefined}
            data-open={dataAttr(child && entry.open)}
            {...rowProps}
            style={{
              '--lnt-row-i': index,
              '--lnt-row-depth': entry.depth,
            } as CSSProperties}
          >
            {columns.map((column, cell) => {
              const subject = cell === 0;
              const cellProps = stylex.props(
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
                  className={cx(subject && 'lnt-table__subject', cellProps.className)}
                  data-align={column.align}
                  data-frozen={dataAttr(column.frozen)}
                >
                  {/* The box is what has a height to animate: a `<td>` does not, and a `<tr>`
                      does not either. The twisty goes inside it rather than beside it, because
                      a 16px control left outside holds the row open at 17px when it collapses. */}
                  {child
                    ? (
                        <span {...part('lnt-table__cell', styles.childBox)}>{content}</span>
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
    </tbody>
  );
};
