import { Icon } from '@internal';
import {
  ariaAttr,
  cx,
  dataAttr,
  type FlatRow,
  part,
  reset,
  tableRowMarker as rowMarker,
  tableStyles as styles,
} from '@linteljs/design';

import { useDirection } from '../../material/Material.tsx';

import type {
  FC,
  ReactNode,
  Ref,
} from 'react';
import type { Column } from '../Table.tsx';

interface TwistyProps {
  readonly leaf: boolean;
  readonly open: boolean;
  readonly label: string;
  readonly onToggle: (() => void)
    | undefined;
}

export interface TableRowProps<Row> {
  readonly columns: readonly Column<Row>[];
  readonly entry: FlatRow<Row>;
  readonly index: number;
  // Where the row sits on screen, which is what the entrance stagger counts. The row number would
  // delay row 4,999 by 140 seconds behind `animation-fill-mode: backwards`.
  readonly position: number;
  readonly last: boolean;
  readonly nested: boolean;
  readonly expanded: ReadonlySet<string>;
  readonly onToggle: ((key: string, open: boolean) => void)
    | undefined;
  readonly expandLabel: (row: Row) => string;
  readonly layout: 'auto' | 'fixed';
  readonly measure: Ref<HTMLTableRowElement> | undefined;
  readonly offset: number;
}

const VARIANT = {
  figure: styles.figure,
  literal: styles.literal,
} as const;

const Twisty: FC<TwistyProps> = ({
  leaf,
  open,
  label,
  onToggle,
}) => {
  const rtl = useDirection() === 'rtl';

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
        'ljd-table__twisty',
        reset.bareButton,
        reset.focusRing,
        styles.twisty,
        rtl && styles.twistyRtl,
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

export const TableRow = <Row,>({
  columns,
  entry,
  index,
  position,
  last,
  nested,
  expanded,
  onToggle,
  expandLabel,
  layout,
  measure,
  offset,
}: TableRowProps<Row>): ReactNode => {
  const child = entry.parent !== undefined;

  const rowProps = part(
    'ljd-table__row',
    styles.row,
    styles.rowEnter,
    rowMarker,
    child && styles.openable,
    styles.rowPosition(position, entry.depth),
  );

  return (
    <tr
      ref={measure}
      data-index={index}
      data-key={entry.key}
      data-depth={nested ? entry.depth : undefined}
      data-open={dataAttr(child && entry.open)}
      aria-rowindex={offset + index + 2}
      {...rowProps}
    >
      {columns
        .map((column, cell) => {
          const subject = cell === 0;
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

          const cellProps = part(
            cx('ljd-table__cell', subject && 'ljd-table__subject'),
            styles.cell,
            subject && styles.cellFirst,
            cell === columns.length - 1 && styles.cellLast,
            last && styles.cellNoBorder,
            subject && styles.subject,
            subject && entry.depth > 0 && styles.subjectNested,
            column.variant !== undefined && VARIANT[column.variant],
            column.align === 'end' && styles.alignEnd,
            layout === 'fixed' && styles.fixedCell,
            column.frozen === true && styles.frozenCell,
            child && styles.childCell,
          );

          return (
            <td
              key={column.key}
              {...cellProps}
              data-align={column.align}
              data-frozen={dataAttr(column.frozen)}
            >
              {/* The box is what has a height to animate: a `<td>` does not, and a `<tr>` does not
                either. The twisty goes inside it rather than beside it, because a 16px control
                left outside holds the row open at 17px when it collapses. */}
              {child
                ? <span {...part('ljd-table__box', styles.childBox)}>{content}</span>
                : <>{content}</>}
            </td>
          );
        })}
    </tr>
  );
};
