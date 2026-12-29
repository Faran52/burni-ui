import {
  cx,
  field,
  lensPill,
  lensStyles,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  sliderStyles as styles,
} from '@burni-ui/design';
import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { Lens } from '@internal/index.ts';
import { machinePart } from '@utils/propsUtils.ts';
import { normalizeProps } from '@zag-js/react';
import * as slider from '@zag-js/slider';
import { omit } from 'es-toolkit';
import { type FC, useId } from 'react';

import { useDirection, useMaterialTier } from '../material/Material.tsx';

import { useGlide } from './hooks/useGlide.ts';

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

const LENS = {
  width: 42,
  height: 26,
};
const PILL = lensPill(LENS);
// Half of the knob at rest.
const INSET = 13;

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
  readOnly = false,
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
  const rtl = useDirection() === 'rtl';
  const described = useField({
    disabled,
    hint,
    error,
    invalid,
  });

  const [machineProps, elementProps] = slider.splitProps(rest);

  const service = useMachine(slider.machine, {
    // Said as it is printed.
    ...(formatValue !== undefined && {
      getAriaValueText: (details) => {
        return formatValue(details.value);
      },
    }),
    ...omit(machineProps, [
      'dir',
      'defaultValue',
      'orientation',
      'minStepsBetweenThumbs',
      'thumbCollisionBehavior',
    ]),
    id,
    ids: { control: elementId },
    origin,
    thumbAlignment,
    largeStep,
    min,
    max,
    step,
    disabled,
    readOnly,
    invalid: described.invalid,
    value: [value],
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

  const { dragging } = api;
  const contained = thumbAlignment === 'contain';
  const {
    along,
    following,
    onPointerDownCapture,
  } = useGlide({
    dragging,
    along: api.getThumbPercent(0),
    inset: contained ? INSET : 0,
    rtl,
  });
  const rangeStyle = api.getRangeProps().style;

  const rootProps = machinePart(api.getRootProps(), cx('burni-slider-field', className), field.root);
  const labelProps = machinePart(api.getLabelProps(), 'burni-slider__label', reset.srOnly);
  const controlProps = machinePart(
    api.getControlProps(),
    'burni-slider',
    lensStyles.control,
    dragging && lensStyles.controlHeld,
    lensStyles.size(LENS.width, LENS.height, PILL),
    styles.root,
    following && styles.following,
    styles.along(along),
    styles.place,
    !contained && styles.placeOver,
    rtl && styles.placeRtl,
    origin === 'center' && styles.fromCenter,
    origin === 'end' && styles.fromEnd,
    readOnly && styles.readOnly,
    disabled && styles.disabled,
  );
  const trackProps = machinePart(api.getTrackProps(), 'burni-slider__rail', styles.rail, lensStyles.cut);
  const rangeProps = machinePart(api.getRangeProps(), 'burni-slider__fill', styles.fill);
  const thumbProps = machinePart(
    api.getThumbProps({ index: 0 }),
    'burni-slider__thumb',
    reset.focusRing,
    styles.thumb,
    flat && styles.thumbFlat,
  );
  const inputProps = api.getHiddenInputProps({ index: 0 });
  const valueTextProps = machinePart(api.getValueTextProps(), 'burni-slider__value', styles.value);

  // On its step and in its range, as the thumb is.
  const figure = formatValue?.(api.getThumbValue(0));

  return (
    <div {...rootProps}>
      <span {...labelProps}>{label}</span>
      <div {...part('burni-slider-row', styles.row)}>
        <div
          {...passthrough(elementProps)}
          {...controlProps}
          onPointerDownCapture={onPointerDownCapture}
        >
          <div {...trackProps}>
            <div {...rangeProps} />
          </div>
          <div
            {...described.getDescribedProps()}
            {...thumbProps}
          >
            {/* Zag 1.49 posts the value of a disabled slider. */}
            <input {...inputProps} disabled={disabled} />
            <Lens
              size={LENS}
              held={dragging}
              flat={flat}
            >
              <span {...part('burni-slider__copy', styles.rail, styles.copy)}>
                <span
                  style={rangeStyle}
                  {...part('burni-slider__copy-fill', styles.fill)}
                />
              </span>
            </Lens>
          </div>
        </div>
        {figure !== undefined && (
          <output {...valueTextProps}>
            {figure}
          </output>
        )}
      </div>
      {described.showHint && <span {...described.getHintProps()}>{hint}</span>}
      {described.showError && <span {...described.getErrorProps()}>{error}</span>}
    </div>
  );
};
