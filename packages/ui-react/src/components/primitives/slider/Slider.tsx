import {
  cx,
  morphThumb,
  passthrough,
  type PassthroughProps,
  reset,
  sliderDraggingMarker as draggingMarker,
  sliderStyles as styles,
} from '@burni-ui/design';
import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { machinePart } from '@utils/propsUtils.ts';
import { normalizeProps } from '@zag-js/react';
import * as slider from '@zag-js/slider';
import { omit } from 'es-toolkit';
import {
  type FC,
  useEffect,
  useId,
  useMemo,
  useRef,
} from 'react';

import { useMaterialTier } from '../material/Material.tsx';

import type { Props as MachineProps } from '@zag-js/slider';

type Reshaped
  = | 'id'
    | 'dir'
    | 'ids'
    | 'value'
    | 'defaultValue'
    | 'onValueChange'
    | 'onValueChangeEnd'
    | 'orientation'
    | 'aria-label'
    | 'aria-labelledby'
    | 'minStepsBetweenThumbs'
    | 'thumbCollisionBehavior';

export interface SliderProps extends PassthroughProps, Omit<MachineProps, Reshaped> {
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
  readonly name?: string | undefined;
  readonly form?: string | undefined;
  // Renders the figure. Absent prints nothing, because a number nobody asked for is noise.
  readonly formatValue?: ((value: number) => string)
    | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly className?: string | undefined;
}

// What the machine jumps by on PageUp when nobody says.
const STEPS_PER_PAGE = 10;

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
  origin = 'start',
  thumbAlignment = 'contain',
  className,
  largeStep = STEPS_PER_PAGE * step,
  // The element's id, which the machine would otherwise take for its own.
  id: elementId,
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
    const thumbValues = [value];

    return thumbValues;
  }, [value]);

  const [machineProps, elementProps] = slider.splitProps(rest);

  const service = useMachine(slider.machine, {
    ...omit(machineProps, [
      'dir',
      'defaultValue',
      'orientation',
      'minStepsBetweenThumbs',
      'thumbCollisionBehavior',
    ]),
    id,
    origin,
    thumbAlignment,
    largeStep,
    min,
    max,
    step,
    disabled,
    invalid: described.invalid,
    name,
    form,
    value: sliderValue,
    onValueChange: (details) => {
      for (const next of details.value) {
        onChange(next);
      }
    },
    onValueChangeEnd: (details) => {
      for (const next of details.value) {
        onCommit?.(next);
      }
    },
  });

  const api = slider.connect(service, normalizeProps);

  // The morph follows the machine, not the pointer.
  useEffect(() => {
    morphThumb(controlRef.current, api.dragging);
  }, [api.dragging]);

  const rootProps = machinePart(api.getRootProps(), cx('burni-slider-row', className), styles.row);
  const labelProps = machinePart(api.getLabelProps(), 'burni-slider__label', reset.srOnly);
  const controlProps = machinePart(
    api.getControlProps(),
    'burni-slider',
    draggingMarker,
    styles.root,
    disabled && styles.disabled,
  );
  const trackProps = machinePart(api.getTrackProps(), 'burni-slider__rail', styles.rail);
  const rangeProps = machinePart(api.getRangeProps(), 'burni-slider__fill', styles.fill);
  const thumbProps = machinePart(
    api.getThumbProps({ index: 0 }),
    'burni-slider__thumb',
    reset.focusRing,
    styles.thumb,
    flat && styles.thumbFlat,
  );
  const valueTextProps = machinePart(api.getValueTextProps(), 'burni-slider__value', styles.value);

  return (
    <div {...rootProps}>
      <span {...labelProps}>{label}</span>
      <div
        ref={controlRef}
        {...passthrough({
          ...elementProps,
          id: elementId,
        })}
        {...controlProps}
      >
        <div {...trackProps}>
          <div {...rangeProps} />
        </div>
        <div
          {...thumbProps}
        >
          <input {...described.getDescribedProps()} {...api.getHiddenInputProps({ index: 0 })} />
        </div>
      </div>
      {described.showHint && <span {...described.getHintProps()}>{hint}</span>}
      {described.showError && <span {...described.getErrorProps()}>{error}</span>}
      {formatValue !== undefined && (
        <output {...valueTextProps}>
          {formatValue(value)}
        </output>
      )}
    </div>
  );
};
