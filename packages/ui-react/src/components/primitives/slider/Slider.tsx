import {
  cx,
  morphThumb,
  passthrough,
  reset,
  sliderDraggingMarker as draggingMarker,
  sliderStyles as styles,
} from '@linteljs/ui';
import * as stylex from '@stylexjs/stylex';
import { normalizeProps, useMachine } from '@zag-js/react';
import * as slider from '@zag-js/slider';
import {
  useEffect,
  useId,
  useMemo,
  useRef,
} from 'react';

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
  // Renders the figure. Absent prints nothing, because a number nobody asked for is noise.
  readonly formatValue?: ((value: number) => string)
    | undefined;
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
  formatValue,
  className,
  ...rest
}) => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';
  const controlRef = useRef<HTMLDivElement>(null);

  const sliderValue = useMemo(() => {
    return [value];
  }, [value]);

  const service = useMachine(slider.machine, {
    id,
    min,
    max,
    step,
    disabled,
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
  const rowProps = stylex.props(styles.row);
  const rootProps = stylex.props(draggingMarker, styles.root, disabled && styles.disabled);
  const railProps = stylex.props(styles.rail);
  const fillProps = stylex.props(styles.fill);
  const thumbProps = stylex.props(reset.focusRing, styles.thumb, flat && styles.thumbFlat);
  const valueProps = stylex.props(styles.value);
  const labelProps = stylex.props(reset.srOnly);

  /*
   * The morph follows the machine, not the pointer.
   *
   * It followed the pointer, and the pointer is the wrong thing to follow: the machine tracks a
   * drag with `trackPointerMove` on the document, so a release anywhere off the control never
   * reached a handler on it and a long drag left the thumb magnified for good. Which half of the
   * control was pressed decided whether it grew at all, for the same reason. `api.dragging` is
   * one fact, is what `data-dragging` already carries for the fill alpha, and is true wherever
   * the hand ends up.
   */
  useEffect(() => {
    morphThumb(controlRef.current, api.dragging);
  }, [api.dragging]);

  return (
    <div {...api.getRootProps()} {...rowProps} className={cx('lnt-slider-row', rowProps.className, className)}>
      <span {...api.getLabelProps()} {...labelProps}>{label}</span>
      <div
        ref={controlRef}
        data-dragging={api.dragging ? '' : undefined}
        {...passthrough(rest)}
        {...api.getControlProps()}
        {...rootProps}
        className={cx('lnt-slider', rootProps.className)}
      >
        <div {...api.getTrackProps()} {...railProps} className={cx('lnt-slider__rail', railProps.className)} />
        <div {...api.getRangeProps()} {...fillProps} className={cx('lnt-slider__fill', fillProps.className)} />
        <div
          {...api.getThumbProps({ index: 0 })}
          {...thumbProps}
          className={cx('lnt-slider__thumb', thumbProps.className)}
        >
          <input {...api.getHiddenInputProps({ index: 0 })} />
        </div>
      </div>
      {formatValue !== undefined && (
        <output {...api.getValueTextProps()} {...valueProps} className={cx('lnt-slider__value', valueProps.className)}>
          {formatValue(value)}
        </output>
      )}
    </div>
  );
};
