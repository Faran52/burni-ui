import {
  cx,
  part,
  passthrough,
  progressLinearStyles as styles,
  reset,
} from '@linteljs/design';

import { machinePart } from '@utils/propsUtils.ts';

import { useProgress } from '@hooks/useProgress.ts';

import type { ProgressOptions } from '@hooks/useProgress.ts';
import type { FC } from 'react';

export type ProgressLinearProps = ProgressOptions;

export const ProgressLinear: FC<ProgressLinearProps> = (props) => {
  const {
    label,
    hideLabel = false,
    showValue = false,
    orientation = 'horizontal',
    className,
    ...rest
  } = props;
  const api = useProgress(props);
  const vertical = orientation === 'vertical';
  const labelProps = api.getLabelProps();

  return (
    <div
      {...passthrough(rest)}
      {...machinePart(
        api.getRootProps(),
        cx('ljd-progress', className),
        styles.root,
        vertical && styles.rootVertical,
      )}
    >
      {(label !== undefined || showValue) && (
        <div {...part('ljd-progress__head', !hideLabel && styles.head)}>
          {label !== undefined && (
            <span
              {...machinePart(
                labelProps,
                'ljd-progress__label',
                styles.label,
                hideLabel && reset.srOnly,
              )}
            >
              {label}
            </span>
          )}
          {showValue && (
            <span {...machinePart(api.getValueTextProps(), 'ljd-progress__value', styles.value)}>
              {api.valueAsString}
            </span>
          )}
        </div>
      )}
      <div
        {...machinePart(
          api.getTrackProps(),
          'ljd-progress__track',
          styles.track,
          vertical && styles.trackVertical,
        )}
        aria-labelledby={label === undefined ? undefined : labelProps.id}
      >
        <div
          {...machinePart(
            api.getRangeProps(),
            'ljd-progress__range',
            styles.range,
            vertical && styles.rangeVertical,
            api.indeterminate && styles.rangeBusy,
            api.indeterminate && vertical && styles.rangeBusyVertical,
            api.value === api.max && styles.complete,
          )}
        />
      </div>
    </div>
  );
};
