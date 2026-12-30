import {
  barRowStyles as styles,
  cx,
  dataAttr,
  part,
  passthrough,
  type PassthroughProps,
} from '@burni-ui/design';
import { useFigureTrade } from '@hooks/useFigureTrade.ts';

import { useDirection } from '../../layout/material/Material.tsx';

import type { FC, ReactNode } from 'react';

export interface BarRowItem {
  readonly key: string;
  // Mono, because it is a literal out of a file rather than prose.
  readonly label: string;
  readonly value: number;
  // A mark inside the label cell. Not a figure, so not a column of its own.
  readonly qualifier?: ReactNode;
  // A second figure in its own column. Absent prints nothing.
  readonly trailing?: ReactNode;
}

export interface BarRowProps extends PassthroughProps {
  readonly rows: readonly BarRowItem[];
  // The list owns it so every bar shares one baseline. Absent takes the largest value present.
  readonly max?: number | undefined;
  // The component never formats a figure it did not measure.
  readonly formatValue: (value: number) => string;
  readonly label: string;
  readonly className?: string | undefined;
}

interface BarProps {
  readonly row: BarRowItem;
  readonly ratio: number;
  readonly figure: string;
  readonly trailing: boolean;
}

const FULL = 100;

const Bar: FC<BarProps> = ({
  row,
  ratio,
  figure,
  trailing,
}) => {
  const figureRef = useFigureTrade(figure);
  const side = useDirection() === 'rtl' ? 1 : -1;
  const fill = styles.extent(side * (1 - ratio) * FULL);

  return (
    <li {...part('burni-bar', styles.row)}>
      <div {...part('burni-bar__label-cell', styles.labelCell)}>
        <span {...part('burni-bar__label', styles.label)}>
          {row.label}
        </span>
        {row.qualifier !== undefined && (
          <span {...part('burni-bar__qualifier', styles.qualifier)}>
            {row.qualifier}
          </span>
        )}
      </div>
      <div {...part('burni-bar__track', styles.track)}>
        <span {...part('burni-bar__fill', styles.fill, fill)} />
      </div>
      <span ref={figureRef} {...part('burni-bar__value', styles.figure)}>
        {figure}
      </span>
      {trailing && (
        <span {...part('burni-bar__trailing', styles.figure)}>
          {row.trailing}
        </span>
      )}
    </li>
  );
};

export const BarRow: FC<BarRowProps> = ({
  rows,
  max,
  formatValue,
  label,
  className,
  ...rest
}) => {
  const trailing = rows
    .some((row) => {
      return row.trailing !== undefined;
    });
  const values = rows
    .map((row) => {
      return row.value;
    });
  const ceiling = max ?? Math.max(0, ...values);

  const rootProps = part(cx('burni-bars', className), styles.list, trailing && styles.listTrailing);

  return (
    <ul
      aria-label={label}
      data-trailing={dataAttr(trailing)}
      {...passthrough(rest)}
      {...rootProps}
    >
      {rows
        .map((row) => {
          return (
            <Bar
              key={row.key}
              row={row}
              ratio={ceiling === 0 ? 0 : row.value / ceiling}
              figure={formatValue(row.value)}
              trailing={trailing}
            />
          );
        })}
    </ul>
  );
};
