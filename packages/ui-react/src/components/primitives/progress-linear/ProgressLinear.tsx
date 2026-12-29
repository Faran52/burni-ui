import { type ProgressOptions, useProgress } from '@hooks/useProgress.ts';
import {
  cx,
  part,
  passthrough,
  progressLinearStyles as styles,
  reset,
} from '@linteljs/design';
import { machinePart } from '@utils/propsUtils.ts';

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
  // Out of the flow with nothing in it to see, or its gap would push the bar down.
  const headProps = part(
    'ljd-progress__head',
    !hideLabel && styles.head,
    hideLabel && !showValue && reset.srOnly,
  );

  const rootProps = machinePart(
    api.getRootProps(),
    cx('ljd-progress', className),
    styles.root,
    vertical && styles.rootVertical,
  );
  const valueTextProps = machinePart(api.getValueTextProps(), 'ljd-progress__value', styles.value);
  const trackProps = machinePart(
    api.getTrackProps(),
    'ljd-progress__track',
    styles.track,
    vertical && styles.trackVertical,
  );
  const rangeProps = machinePart(
    api.getRangeProps(),
    'ljd-progress__range',
    styles.range,
    vertical && styles.rangeVertical,
    api.indeterminate && styles.rangeBusy,
    api.indeterminate && vertical && styles.rangeBusyVertical,
    api.value === api.max && styles.complete,
  );

  return (
    <div
      {...passthrough(rest)}
      {...rootProps}
    >
      {(label !== undefined || showValue) && (
        <div {...headProps}>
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
            <span {...valueTextProps}>
              {api.valueAsString}
            </span>
          )}
        </div>
      )}
      <div
        {...trackProps}
        aria-labelledby={label === undefined ? undefined : labelProps.id}
      >
        <div
          {...rangeProps}
        />
      </div>
    </div>
  );
};
