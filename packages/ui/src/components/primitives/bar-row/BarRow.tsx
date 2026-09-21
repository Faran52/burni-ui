import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef } from 'react';

import { fillBars } from '@utils/motionUtils.ts';
import { cx, passthrough } from '@utils/propsUtils.ts';

import { styles } from './BarRow.stylex.ts';

import type { PassthroughProps } from '@types';
import type { ReactNode } from 'react';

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

export const BarRow = ({
  rows,
  max,
  formatValue,
  label,
  className,
  ...rest
}: BarRowProps): ReactNode => {
  const ref = useRef<HTMLUListElement>(null);
  const trailing = rows.some((row) => {
    return row.trailing !== undefined;
  });
  const ceiling = max ?? Math.max(...rows.map((row) => {
    return row.value;
  }), 0);

  useEffect(() => {
    if (ref.current !== null) {
      fillBars(ref.current);
    }
  }, [rows]);

  const listProps = stylex.props(styles.list, trailing && styles.listTrailing);
  const rowProps = stylex.props(styles.row);
  const labelCellProps = stylex.props(styles.labelCell);
  const labelProps = stylex.props(styles.label);
  const qualifierProps = stylex.props(styles.qualifier);
  const trackProps = stylex.props(styles.track);
  const fillProps = stylex.props(styles.fill);
  const figureProps = stylex.props(styles.figure);
  const trailingProps = stylex.props(styles.figure, styles.trailing);

  return (
    <ul
      ref={ref}
      aria-label={label}
      data-trailing={trailing ? '' : undefined}
      {...passthrough(rest)}
      {...listProps}
      className={cx('lnt-bars', listProps.className, className)}
    >
      {rows.map((row) => {
        const ratio = ceiling === 0 ? 0 : row.value / ceiling;

        return (
          <li key={row.key} {...rowProps} className={cx('lnt-bar', rowProps.className)}>
            <div {...labelCellProps} className={cx('lnt-bar__label-cell', labelCellProps.className)}>
              <span {...labelProps} className={cx('lnt-bar__label', labelProps.className)}>
                {row.label}
              </span>
              {row.qualifier !== undefined && (
                <span {...qualifierProps} className={cx('lnt-bar__qualifier', qualifierProps.className)}>
                  {row.qualifier}
                </span>
              )}
            </div>
            <div {...trackProps} className={cx('lnt-bar__track', trackProps.className)}>
              {/* The resting state is the real width, set here rather than by the animation, so a
                  bar is correct before any script runs and after one is skipped. */}
              <span
                {...fillProps}
                className={cx('lnt-bar__fill', fillProps.className)}
                style={{ transform: `scaleX(${String(ratio)})` }}
              />
            </div>
            <span {...figureProps} className={cx('lnt-bar__value', figureProps.className)}>
              {formatValue(row.value)}
            </span>
            {trailing && (
              <span {...trailingProps} className={cx('lnt-bar__trailing', trailingProps.className)}>
                {row.trailing}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
};
