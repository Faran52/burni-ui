import {
  cx,
  morphThumb,
  passthrough,
  reset,
  sliderDraggingMarker as draggingMarker,
  sliderStyles as styles,
} from '@linteljs/ui';
import { normalizeProps, useMachine } from '@zag-js/react';
import * as slider from '@zag-js/slider';
import {
  useEffect,
  useId,
  useMemo,
  useRef,
} from 'react';

import { machinePart } from '@utils/propsUtils.ts';

import { useField } from '@hooks/useField.ts';
import { useMaterialTier } from '@primitives/material/Material.tsx';

import type { PassthroughProps } from '@linteljs/ui';
import type { FC } from 'react';

export interface SliderProps extends PassthroughProps {
  // Controlled. The component holds no state of its own.
  readonly value: number;
  // Fires through the drag.
  readonly onChange: (value: number) => void;
  // Fires once on release, for anything expensive.
  readonly onCommit?: ((value: number) => void)
    | undefined;
  readonly label: string;
  readonly min?: number | undefined;
  readonly max?: number | undefined;
  readonly step?: number | undefined;
  readonly disabled?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  // Submitted with the form, as an input of type range is.
  readonly name?: string | undefined;
  readonly form?: string | undefined;
  // Renders the figure. Absent prints nothing, because a number nobody asked for is noise.
  readonly formatValue?: ((value: number) => string)
    | undefined;
  // What to enter. Prints nothing when absent.
  readonly hint?: string | undefined;
  // What is wrong. Announced as an error rather than as guidance, and it implies invalid.
  readonly error?: string | undefined;
  readonly className?: string | undefined;
}

export const Slider: FC<SliderProps> = ({
  value,
  onChange,
  onCommit,
  label,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  invalid,
  name,
  form,
  formatValue,
  hint,
  error,
  className,
  ...rest
}) => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';
  const controlRef = useRef<HTMLDivElement>(null);
  const described = useField({
    disabled,
    hint,
    error,
    invalid,
  });

  const sliderValue = useMemo(() => {
    return [value];
  }, [value]);

  const service = useMachine(slider.machine, {
    id,
    min,
    max,
    step,
    disabled,
    invalid: described.invalid,
    name,
    form,
    value: sliderValue,
    onValueChange: (details) => {
      const next = details.value[0];

      if (next !== undefined) {
        onChange(next);
      }
    },
    onValueChangeEnd: (details) => {
      const next = details.value[0];

      if (next !== undefined && onCommit !== undefined) {
        onCommit(next);
      }
    },
  });

  const api = slider.connect(service, normalizeProps);

  // The morph follows the machine, not the pointer.
  useEffect(() => {
    morphThumb(controlRef.current, api.dragging);
  }, [api.dragging]);

  return (
    <div {...machinePart(api.getRootProps(), cx('lnt-slider-row', className), styles.row)}>
      <span {...machinePart(api.getLabelProps(), 'lnt-slider__label', reset.srOnly)}>{label}</span>
      <div
        ref={controlRef}
        {...passthrough(rest)}
        {...machinePart(api.getControlProps(), 'lnt-slider', draggingMarker, styles.root, disabled && styles.disabled)}
      >
        <div {...machinePart(api.getTrackProps(), 'lnt-slider__rail', styles.rail)} />
        <div {...machinePart(api.getRangeProps(), 'lnt-slider__fill', styles.fill)} />
        <div
          {...machinePart(
            api.getThumbProps({ index: 0 }),
            'lnt-slider__thumb',
            reset.focusRing,
            styles.thumb,
            flat && styles.thumbFlat,
          )}
        >
          <input {...described.getDescribedProps()} {...api.getHiddenInputProps({ index: 0 })} />
        </div>
      </div>
      {described.showHint && <span {...described.getHintProps()}>{hint}</span>}
      {described.showError && <span {...described.getErrorProps()}>{error}</span>}
      {formatValue !== undefined && (
        <output {...machinePart(api.getValueTextProps(), 'lnt-slider__value', styles.value)}>
          {formatValue(value)}
        </output>
      )}
    </div>
  );
};
