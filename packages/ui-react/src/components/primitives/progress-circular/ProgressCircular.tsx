import { type ProgressOptions, useProgress } from '@hooks/useProgress.ts';
import {
  cx,
  passthrough,
  progressCircularStyles as styles,
  reset,
} from '@linteljs/design';
import { machinePart } from '@utils/propsUtils.ts';

import type { FC } from 'react';

export interface ProgressCircularProps extends Omit<ProgressOptions, 'hideLabel' | 'orientation'> {
  readonly size?: number | undefined;
  readonly thickness?: number | undefined;
}

export const ProgressCircular: FC<ProgressCircularProps> = (props) => {
  const {
    label,
    showValue = false,
    size = 44,
    thickness = 4,
    className,
    ...rest
  } = props;
  const api = useProgress(props);
  const labelProps = api.getLabelProps();

  const rootProps = machinePart(
    api.getRootProps(),
    cx('ljd-progress-circular', className),
    styles.root,
    styles.gauge(size, thickness),
  );
  const circleProps = machinePart(
    api.getCircleProps(),
    'ljd-progress-circular__circle',
    styles.circle,
    api.indeterminate && styles.circleBusy,
  );
  const circleTrackProps = machinePart(
    api.getCircleTrackProps(),
    'ljd-progress-circular__track',
    styles.track,
  );
  const circleRangeProps = machinePart(
    api.getCircleRangeProps(),
    'ljd-progress-circular__range',
    api.indeterminate ? styles.rangeBusy : styles.range,
    api.value === api.max && styles.rangeComplete,
  );
  const valueTextProps = machinePart(api.getValueTextProps(), 'ljd-progress-circular__value', styles.value);

  return (
    <div
      {...passthrough(rest)}
      {...rootProps}
    >
      {label !== undefined && (
        <span {...machinePart(labelProps, 'ljd-progress-circular__label', reset.srOnly)}>
          {label}
        </span>
      )}
      <svg
        {...circleProps}
        aria-labelledby={label === undefined ? undefined : labelProps.id}
      >
        <circle
          {...circleTrackProps}
        />
        <circle
          {...circleRangeProps}
        />
      </svg>
      {showValue && (
        <span {...valueTextProps}>
          {api.valueAsString}
        </span>
      )}
    </div>
  );
};
