import { toggle as TOGGLE } from '@linteljs/tokens';
import {
  cx,
  part,
  passthrough,
  switchStyles as styles,
  switchVars as vars,
  travel,
} from '@linteljs/ui';
import { normalizeProps, useMachine } from '@zag-js/react';
import * as zagSwitch from '@zag-js/switch';
import {
  useId,
  useLayoutEffect,
  useRef,
} from 'react';

import { machinePart } from '@utils/propsUtils.ts';

import { useField } from '@hooks/useField.ts';
import { useMaterialTier } from '@primitives/material/Material.tsx';

import type { PassthroughProps } from '@linteljs/ui';
import type { FC } from 'react';

export interface SwitchProps extends PassthroughProps {
  // Controlled. The component holds no state of its own.
  readonly checked: boolean;
  // Takes effect immediately. A switch that needs confirming is the wrong control.
  readonly onChange: (checked: boolean) => void;
  readonly label: string;
  // Submitted with the form, as a checkbox is.
  readonly name?: string | undefined;
  readonly value?: string | undefined;
  readonly form?: string | undefined;
  // Momentary, while a write is in flight.
  readonly busy?: boolean | undefined;
  // Why it cannot be changed, in words. Never opacity alone.
  readonly reason?: string | undefined;
  // What is wrong. Announced as an error rather than as guidance.
  readonly error?: string | undefined;
  readonly showLabel?: boolean | undefined;
  readonly className?: string | undefined;
}

export const Switch: FC<SwitchProps> = ({
  checked,
  onChange,
  label,
  name,
  value = 'on',
  form,
  busy = false,
  reason,
  error,
  showLabel = false,
  className,
  ...rest
}) => {
  const id = useId();
  const trackRef = useRef<HTMLSpanElement>(null);
  const flat = useMaterialTier() === 'flat';
  const previousRef = useRef(checked);
  const disabled = busy || reason !== undefined;
  // `reason` says why it cannot be changed, so it is the control's description, not loose text.
  const described = useField({
    hint: reason,
    error,
  });

  const service = useMachine(zagSwitch.machine, {
    id,
    checked,
    disabled,
    label,
    name,
    value,
    form,
    onCheckedChange: (details) => {
      onChange(details.checked);
    },
  });
  const api = zagSwitch.connect(service, normalizeProps);

  useLayoutEffect(() => {
    if (trackRef.current !== null && previousRef.current !== checked) {
      travel(trackRef.current, {
        reference: vars['--lnt-switch-x'],
        attribute: 'data-state',
        on: 'checked',
        off: 'unchecked',
        open: checked,
        spring: TOGGLE,
      });
    }

    previousRef.current = checked;
  }, [checked]);

  return (
    <label
      {...machinePart(
        api.getRootProps(),
        cx(showLabel ? 'lnt-switch__label' : 'lnt-switch-root', className),
        showLabel && styles.label,
      )}
      {...passthrough(rest)}
    >
      <input {...described.getDescribedProps()} {...api.getHiddenInputProps()} />
      <span
        ref={trackRef}
        {...machinePart(
          api.getControlProps(),
          cx('lnt-switch', showLabel ? undefined : className),
          styles.track,
          styles.checkable,
          flat && styles.trackCheckedFlat,
          disabled && styles.trackDisabled,
        )}
      >
        <span {...machinePart(api.getThumbProps(), 'lnt-switch__thumb', styles.thumb)} />
      </span>
      {showLabel && (
        <span {...api.getLabelProps()}>
          {label}
          {reason !== undefined && (
            <span
              id={described.getHintProps().id}
              {...part('lnt-switch__reason', styles.reason)}
            >
              {reason}
            </span>
          )}
        </span>
      )}
    </label>
  );
};
