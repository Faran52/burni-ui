import {
  barRowStyles as styles,
  cx,
  dataAttr,
  fillBars,
  part,
  passthrough,
} from '@linteljs/ui';
import { maxBy } from 'es-toolkit';
import { useLayoutEffect, useRef } from 'react';

import type { PassthroughProps } from '@linteljs/ui';
import type { FC, ReactNode } from 'react';

export interface BarRowItem {
  readonly key: string;
  // Mono, because it is a literal out of a file rather than prose.
  readonly label: string;
  readonly value: number;
  // A mark inside the label cell. Not a figure, so not a column of its own.
  readonly qualifier?: ReactNode | undefined;
  // A second figure in its own column. Absent prints nothing.
  readonly trailing?: ReactNode | undefined;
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

export const BarRow: FC<BarRowProps> = ({
  rows,
  max,
  formatValue,
  label,
  className,
  ...rest
}) => {
  const ref = useRef<HTMLUListElement>(null);
  const trailing = rows.some((row) => {
    return row.trailing !== undefined;
  });
  const ceiling = max ?? maxBy(rows, (row) => {
    return row.value;
  })?.value ?? 0;

  useLayoutEffect(() => {
    if (ref.current !== null) {
      fillBars(ref.current);
    }
  }, [rows]);

  return (
    <ul
      ref={ref}
      aria-label={label}
      data-trailing={dataAttr(trailing)}
      {...passthrough(rest)}
      {...part(cx('lnt-bars', className), styles.list, trailing && styles.listTrailing)}
    >
      {rows.map((row) => {
        const ratio = ceiling === 0 ? 0 : row.value / ceiling;

        return (
          <li key={row.key} {...part('lnt-bar', styles.row)}>
            <div {...part('lnt-bar__label-cell', styles.labelCell)}>
              <span {...part('lnt-bar__label', styles.label)}>
                {row.label}
              </span>
              {row.qualifier !== undefined && (
                <span {...part('lnt-bar__qualifier', styles.qualifier)}>
                  {row.qualifier}
                </span>
              )}
            </div>
            <div {...part('lnt-bar__track', styles.track)}>
              {/* The resting state is the real width, set here rather than by the animation, so a
                  bar is correct before any script runs and after one is skipped. */}
              <span
                data-part="fill"
                {...part('lnt-bar__fill', styles.fill)}
                style={{ transform: `scaleX(${String(ratio)})` }}
              />
            </div>
            <span {...part('lnt-bar__value', styles.figure)}>
              {formatValue(row.value)}
            </span>
            {trailing && (
              <span {...part('lnt-bar__trailing', styles.figure, styles.trailing)}>
                {row.trailing}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
};
