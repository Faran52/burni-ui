import {
  cx,
  passthrough,
  reset,
  segmentedControlStyles as styles,
  slideThumb,
} from '@linteljs/ui';
import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef } from 'react';

import { useMaterialTier } from '@primitives/material/Material.tsx';

import type { PassthroughProps } from '@linteljs/ui';
import type { KeyboardEvent, ReactNode } from 'react';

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

// Home and End are the ends of the set, which for two to four options is the first and the last.
const STEP: Readonly<Record<string, number | undefined>> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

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

  /*
   * The APG radio-group pattern, because that is what this is: one choice out of a small set.
   * Arrows move the selection and wrap, and the group is a single tab stop with the tabindex
   * riding the checked option. The specimen page promised the arrows and nothing implemented
   * them, which is the kind of gap a role is supposed to rule out.
   *
   * On the options rather than on the group, because the options are what hold focus.
   */
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    const step = STEP[event.key];

    if (step === undefined) {
      return;
    }

    event.preventDefault();

    // Logical rather than physical: in Arabic the key pointing at an option is the one that
    // reaches it, so the horizontal pair flips and the vertical pair does not.
    const horizontal = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
    const rtl = horizontal && getComputedStyle(event.currentTarget).direction === 'rtl';
    const forward = rtl ? -step : step;
    const index = options.findIndex((option) => {
      return option.value === value;
    });
    const next = options[(index + forward + options.length) % options.length];

    if (next === undefined) {
      return;
    }

    onChange(next.value);
    ref.current?.querySelector<HTMLButtonElement>(`[data-value="${next.value}"]`)?.focus();
  };

  return (
    <div
      ref={ref}
      role="radiogroup"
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
            role="radio"
            aria-checked={selected}
            // Roving, so the group is one tab stop and Tab lands on the current choice.
            tabIndex={selected ? 0 : -1}
            onKeyDown={onKeyDown}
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
