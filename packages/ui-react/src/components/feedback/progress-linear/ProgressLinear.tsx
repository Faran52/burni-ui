import {
  cx,
  part,
  passthrough,
  progressLinearStyles as styles,
  reset,
} from '@burni-ui/design';
import { type ProgressOptions, useProgress } from '@hooks/useProgress.ts';
import { machinePart } from '@utils/propsUtils.ts';

import { useDirection } from '../../layout/material/Material.tsx';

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
  const rtl = useDirection() === 'rtl';
  const vertical = orientation === 'vertical';
  const labelProps = api.getLabelProps();
  // Out of the flow with nothing in it to see, or its gap would push the bar down.
  const headProps = part(
    'burni-progress__head',
    !hideLabel && styles.head,
    hideLabel && !showValue && reset.srOnly,
  );

  const rootProps = machinePart(
    api.getRootProps(),
    cx('burni-progress', className),
    styles.root,
    vertical && styles.rootVertical,
  );
  const valueTextProps = machinePart(api.getValueTextProps(), 'burni-progress__value', styles.value);
  const trackProps = machinePart(
    api.getTrackProps(),
    'burni-progress__track',
    styles.track,
    vertical && styles.trackVertical,
  );
  const rangeProps = machinePart(
    api.getRangeProps(),
    'burni-progress__range',
    styles.range,
    vertical && styles.rangeVertical,
    api.indeterminate && styles.rangeBusy,
    api.indeterminate && !vertical && rtl && styles.rangeBusyRtl,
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
                'burni-progress__label',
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
