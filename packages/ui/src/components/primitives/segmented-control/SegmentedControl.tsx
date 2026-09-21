import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef } from 'react';

import { slideThumb } from '@utils/motionUtils.ts';
import { cx, passthrough } from '@utils/propsUtils.ts';

import { useMaterialTier } from '@primitives/material/Material.tsx';

import { reset } from '@internal/reset/Reset.stylex.ts';

import { styles } from './SegmentedControl.stylex.ts';

import type { PassthroughProps } from '@types';
import type { ReactNode } from 'react';

export interface SegmentedOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

export interface SegmentedControlProps<T extends string> extends PassthroughProps {
  // Two to four. Past that it is a Select.
  readonly options: readonly SegmentedOption<T>[];
  // Controlled, and always one of them. There is no unset state.
  readonly value: T;
  readonly onChange: (value: T) => void;
  readonly label: string;
  // The travelling thumb. Off by default, because one that has nowhere to travel is a fill.
  readonly animated?: boolean | undefined;
  readonly className?: string | undefined;
}

export const SegmentedControl = <T extends string>({
  options,
  value,
  onChange,
  label,
  animated = false,
  className,
  ...rest
}: SegmentedControlProps<T>): ReactNode => {
  const ref = useRef<HTMLDivElement>(null);
  const flat = useMaterialTier() === 'flat';

  useEffect(() => {
    if (animated && ref.current !== null) {
      slideThumb(ref.current, value);
    }
  }, [animated, value]);

  const rootProps = stylex.props(styles.root);
  const thumbProps = stylex.props(styles.thumb, flat && styles.thumbFlat);

  return (
    <div
      ref={ref}
      role="group"
      aria-label={label}
      {...passthrough(rest)}
      {...rootProps}
      className={cx('lnt-segmented', rootProps.className, className)}
    >
      {animated && (
        <span
          {...thumbProps}
          className={cx('lnt-segmented__thumb', thumbProps.className)}
          aria-hidden="true"
        />
      )}
      {options.map((option) => {
        const selected = option.value === value;
        const optionProps = stylex.props(
          reset.bareButton,
          reset.focusRing,
          styles.option,
          selected && styles.optionSelected,
          selected && !animated && styles.optionStill,
          selected && !animated && flat && styles.optionStillFlat,
        );

        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            data-value={option.value}
            onClick={() => {
              onChange(option.value);
            }}
            {...optionProps}
            className={cx('lnt-segmented__option', optionProps.className)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
};
