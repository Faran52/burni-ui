import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import {
  cx,
  morphThumb,
  passthrough,
  type PassthroughProps,
  reset,
  sliderDraggingMarker as draggingMarker,
  sliderStyles as styles,
} from '@linteljs/design';
import { machinePart } from '@utils/propsUtils.ts';
import { normalizeProps } from '@zag-js/react';
import * as slider from '@zag-js/slider';
import {
  type FC,
  useEffect,
  useId,
  useMemo,
  useRef,
} from 'react';

import { useMaterialTier } from '../material/Material.tsx';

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
  readonly name?: string | undefined;
  readonly form?: string | undefined;
  // Renders the figure. Absent prints nothing, because a number nobody asked for is noise.
  readonly formatValue?: ((value: number) => string)
    | undefined;
  readonly hint?: string | undefined;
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
    const thumbValues = [value];

    return thumbValues;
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

  const rootProps = machinePart(api.getRootProps(), cx('ljd-slider-row', className), styles.row);
  const labelProps = machinePart(api.getLabelProps(), 'ljd-slider__label', reset.srOnly);
  const controlProps = machinePart(
    api.getControlProps(),
    'ljd-slider',
    draggingMarker,
    styles.root,
    disabled && styles.disabled,
  );
  const trackProps = machinePart(api.getTrackProps(), 'ljd-slider__rail', styles.rail);
  const rangeProps = machinePart(api.getRangeProps(), 'ljd-slider__fill', styles.fill);
  const thumbProps = machinePart(
    api.getThumbProps({ index: 0 }),
    'ljd-slider__thumb',
    reset.focusRing,
    styles.thumb,
    flat && styles.thumbFlat,
  );
  const valueTextProps = machinePart(api.getValueTextProps(), 'ljd-slider__value', styles.value);

  return (
    <div {...rootProps}>
      <span {...labelProps}>{label}</span>
      <div
        ref={controlRef}
        {...passthrough(rest)}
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
