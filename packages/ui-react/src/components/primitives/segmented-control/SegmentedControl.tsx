import {
  cx,
  part,
  passthrough,
  reset,
  segmentedControlStyles as styles,
} from '@linteljs/ui';
import * as radio from '@zag-js/radio-group';
import { normalizeProps, useMachine } from '@zag-js/react';
import { useId } from 'react';

import { useMaterialTier } from '@primitives/material/Material.tsx';

import type { PassthroughProps } from '@linteljs/ui';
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
  const id = useId();
  const flat = useMaterialTier() === 'flat';

  /*
   * The machine owns the whole radio-group contract: roving focus, arrow wrapping, Home and End,
   * logical direction in RTL, and the indicator rect. It measures the checked item and publishes
   * `--left` and `--width`, so the thumb travels on a CSS transition and sits in the right place
   * with no script mounted, which a measured-and-sprung thumb never could.
   */
  const service = useMachine(radio.machine, {
    id,
    value,
    orientation: 'horizontal',
    onValueChange: (details) => {
      onChange(details.value as T);
    },
  });
  const api = radio.connect(service, normalizeProps);

  return (
    <div
      {...api.getRootProps()}
      {...passthrough(rest)}
      {...part(cx('lnt-segmented', className), styles.root)}
    >
      <span {...api.getLabelProps()} {...part('lnt-segmented__label', reset.srOnly)}>
        {label}
      </span>

      {animated && (
        <span
          {...api.getIndicatorProps()}
          {...part('lnt-segmented__thumb', styles.thumb, flat && styles.thumbFlat)}
        />
      )}

      {options.map((option) => {
        const selected = option.value === value;

        return (
          <label
            key={option.value}
            {...api.getItemProps({ value: option.value })}
            {...part(
              'lnt-segmented__option',
              reset.focusRing,
              styles.option,
              selected && styles.optionSelected,
              selected && !animated && styles.optionStill,
              selected && !animated && flat && styles.optionStillFlat,
            )}
          >
            <span {...api.getItemTextProps({ value: option.value })}>{option.label}</span>
            <input {...api.getItemHiddenInputProps({ value: option.value })} />
          </label>
        );
      })}
    </div>
  );
};
