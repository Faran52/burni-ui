import {
  cx,
  passthrough,
  progressCircularStyles as styles,
  reset,
} from '@linteljs/design';

import { machinePart } from '@utils/propsUtils.ts';

import { useProgress } from '@hooks/useProgress.ts';

import type { ProgressOptions } from '@hooks/useProgress.ts';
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

  return (
    <div
      {...passthrough(rest)}
      {...machinePart(
        api.getRootProps(),
        cx('ljd-progress-circular', className),
        styles.root,
        styles.gauge(size, thickness),
      )}
    >
      {label !== undefined && (
        <span {...machinePart(labelProps, 'ljd-progress-circular__label', reset.srOnly)}>
          {label}
        </span>
      )}
      <svg
        {...machinePart(
          api.getCircleProps(),
          'ljd-progress-circular__circle',
          styles.circle,
          api.indeterminate && styles.circleBusy,
        )}
        aria-labelledby={label === undefined ? undefined : labelProps.id}
      >
        <circle
          {...machinePart(
            api.getCircleTrackProps(),
            'ljd-progress-circular__track',
            styles.track,
          )}
        />
        <circle
          {...machinePart(
            api.getCircleRangeProps(),
            'ljd-progress-circular__range',
            api.indeterminate ? styles.rangeBusy : styles.range,
            api.value === api.max && styles.rangeComplete,
          )}
        />
      </svg>
      {showValue && (
        <span {...machinePart(api.getValueTextProps(), 'ljd-progress-circular__value', styles.value)}>
          {api.valueAsString}
        </span>
      )}
    </div>
  );
};
