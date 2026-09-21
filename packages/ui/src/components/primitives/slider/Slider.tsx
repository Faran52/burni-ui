import * as stylex from '@stylexjs/stylex';
import { normalizeProps, useMachine } from '@zag-js/react';
import * as slider from '@zag-js/slider';
import { useId, useRef } from 'react';

import { morphThumb } from '@utils/motionUtils.ts';
import { cx, passthrough } from '@utils/propsUtils.ts';

import { useMaterialTier } from '@primitives/material/Material.tsx';

import { reset } from '@internal/reset/Reset.stylex.ts';

import { draggingMarker, styles } from './Slider.stylex.ts';

import type { PassthroughProps } from '@types';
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
  const ref = useRef<HTMLDivElement>(null);
  const flat = useMaterialTier() === 'flat';

  const service = useMachine(slider.machine, {
    id,
    min,
    max,
    step,
    disabled,
    value: [value],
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

  // The morph rides the pointer rather than the machine, because a spring that starts on a state
  // change starts a frame late and the thumb is already under the finger.
  const morph = (held: boolean): void => {
    morphThumb(ref.current, held);
  };

  return (
    <div {...api.getRootProps()} {...rowProps} className={cx('lnt-slider-row', rowProps.className, className)}>
      <span {...api.getLabelProps()} {...labelProps}>{label}</span>
      <div
        ref={ref}
        data-dragging={api.dragging ? '' : undefined}
        onPointerDown={() => {
          morph(true);
        }}
        onPointerUp={() => {
          morph(false);
        }}
        onPointerCancel={() => {
          morph(false);
        }}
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
