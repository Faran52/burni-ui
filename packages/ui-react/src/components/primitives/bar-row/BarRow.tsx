import {
  barRowStyles as styles,
  cx,
  dataAttr,
  fillBars,
  part,
  passthrough,
  type PassthroughProps,
} from '@burni-ui/design';
import {
  type FC,
  type ReactNode,
  useLayoutEffect,
  useRef,
} from 'react';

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

export const BarRow: FC<BarRowProps> = ({
  rows,
  max,
  formatValue,
  label,
  className,
  ...rest
}) => {
  const ref = useRef<HTMLUListElement>(null);
  const trailing = rows
    .some((row) => {
      return row.trailing !== undefined;
    });
  const values = rows
    .map((row) => {
      return row.value;
    });
  const ceiling = max ?? Math.max(0, ...values);
  // The figures, not `rows`, which a caller may build anew on every render.
  const figures = values.join(' ');

  useLayoutEffect(() => {
    fillBars(ref.current);
  }, [figures, ceiling]);

  const rootProps = part(cx('burni-bars', className), styles.list, trailing && styles.listTrailing);

  return (
    <ul
      ref={ref}
      aria-label={label}
      data-trailing={dataAttr(trailing)}
      {...passthrough(rest)}
      {...rootProps}
    >
      {rows
        .map((row) => {
          const ratio = ceiling === 0 ? 0 : row.value / ceiling;

          const fillProps = part('burni-bar__fill', styles.fill, styles.extent(ratio));

          return (
            <li key={row.key} {...part('burni-bar', styles.row)}>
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
                {/* The resting state is the real width, set here rather than by the animation, so a
                  bar is correct before any script runs and after one is skipped. */}
                <span
                  data-part="fill"
                  {...fillProps}
                />
              </div>
              <span {...part('burni-bar__value', styles.figure)}>
                {formatValue(row.value)}
              </span>
              {trailing && (
                <span {...part('burni-bar__trailing', styles.figure)}>
                  {row.trailing}
                </span>
              )}
            </li>
          );
        })}
    </ul>
  );
};
