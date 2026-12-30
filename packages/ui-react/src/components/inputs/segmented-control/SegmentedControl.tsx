import {
  cx,
  passthrough,
  type PassthroughProps,
  reset,
  track,
} from '@burni-ui/design';
import { useMachine } from '@hooks/useMachine.ts';
import { machinePart } from '@utils/propsUtils.ts';
import * as radio from '@zag-js/radio-group';
import { normalizeProps } from '@zag-js/react';
import { type ReactNode, useId } from 'react';

import { useMaterialTier } from '../../layout/material/Material.tsx';

export interface SegmentedOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

export interface SegmentedControlProps<T extends string> extends PassthroughProps {
  // Two to four. Past that it is a Select.
  readonly options: readonly SegmentedOption<T>[];
  // Controlled. Null is none of them yet, and nothing goes back to it by hand.
  readonly value: T | null;
  readonly onValueChange: (value: T) => void;
  readonly label: string;
  // The travelling thumb. Without it the fill fades from one option to the next.
  readonly animated?: boolean | undefined;
  // Takes the container's width and shares it between the options, rather than hugging them.
  readonly fill?: boolean | undefined;
  // The labels dim and the selected fill stays, so what is chosen can still be read.
  readonly disabled?: boolean | undefined;
  readonly className?: string | undefined;
}

export const SegmentedControl = <T extends string>({
  options,
  value,
  onValueChange,
  label,
  animated = true,
  fill = false,
  disabled = false,
  className,
  id: elementId,
  ...rest
}: SegmentedControlProps<T>): ReactNode => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';

  // The machine owns the whole radio-group contract: roving focus, arrow wrapping, Home and End,
  // logical direction in RTL, and the indicator rect.
  const service = useMachine(radio.machine, {
    id,
    ids: { root: elementId },
    value,
    disabled,
    orientation: 'horizontal',
    onValueChange: (details) => {
      // The machine speaks strings; the caller's own option keeps its type.
      for (const option of options) {
        if (option.value === details.value) {
          onValueChange(option.value);
        }
      }
    },
  });
  const api = radio.connect(service, normalizeProps);

  const rootProps = machinePart(
    api.getRootProps(),
    cx('burni-segmented', className),
    track.root,
    fill && track.rootFill,
  );
  const labelProps = machinePart(api.getLabelProps(), 'burni-segmented__label', reset.srOnly);
  const indicatorProps = machinePart(
    api.getIndicatorProps(),
    'burni-segmented__thumb',
    track.marker,
    flat && track.markerFlat,
  );

  // Until the machine has measured the option the thumb is hidden, and the option carries the fill.
  const filled = !animated || indicatorProps.hidden === true;

  return (
    <div
      {...rootProps}
      {...passthrough(rest)}
    >
      <span {...labelProps}>
        {label}
      </span>

      {animated && (
        <span
          {...indicatorProps}
        />
      )}

      {options
        .map((option) => {
          const selected = option.value === value;

          const itemProps = machinePart(
            api.getItemProps({ value: option.value }),
            'burni-segmented__option',
            reset.focusRing,
            track.item,
            fill && track.itemFill,
            selected && track.itemSelected,
            selected && filled && track.itemStill,
            selected && filled && flat && track.itemStillFlat,
            disabled && track.itemDisabled,
          );

          return (
            <label
              key={option.value}
              {...itemProps}
            >
              <span {...api.getItemTextProps({ value: option.value })}>{option.label}</span>
              <input {...api.getItemHiddenInputProps({ value: option.value })} />
            </label>
          );
        })}
    </div>
  );
};
