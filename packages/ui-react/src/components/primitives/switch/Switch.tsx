import {
  ariaAttr,
  cx,
  dataAttr,
  part,
  passthrough,
  reset,
  switchStyles as styles,
  switchVars as vars,
  travel,
} from '@linteljs/ui';
import { useEffect, useRef } from 'react';

import { useMaterialTier } from '@primitives/material/Material.tsx';

import type { PassthroughProps } from '@linteljs/ui';
import type { FC } from 'react';

export interface SwitchProps extends PassthroughProps {
  // Controlled. The component holds no state of its own.
  readonly checked: boolean;
  // Takes effect immediately. A switch that needs confirming is the wrong control.
  readonly onChange: (checked: boolean) => void;
  readonly label: string;
  // Momentary, while a write is in flight.
  readonly busy?: boolean | undefined;
  // Why it cannot be changed, in words. Never opacity alone.
  readonly reason?: string | undefined;
  readonly showLabel?: boolean | undefined;
  readonly className?: string | undefined;
}

export const Switch: FC<SwitchProps> = ({
  checked,
  onChange,
  label,
  busy = false,
  reason,
  showLabel = false,
  className,
  ...rest
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const flat = useMaterialTier() === 'flat';
  const previousRef = useRef(checked);

  useEffect(() => {
    if (ref.current !== null && previousRef.current !== checked) {
      travel(ref.current, {
        reference: vars['--lnt-switch-x'],
        attribute: 'data-checked',
        open: checked,
      });
    }

    previousRef.current = checked;
  }, [checked]);

  const control = (
    <button
      ref={ref}
      type="button"
      role="switch"
      aria-checked={checked}
      data-checked={dataAttr(checked)}
      aria-label={showLabel ? undefined : label}
      aria-disabled={ariaAttr(busy || reason !== undefined)}
      onClick={() => {
        onChange(!checked);
      }}
      {...passthrough(rest)}
      {...part(
        cx('lnt-switch', showLabel ? undefined : className),
        reset.bareButton,
        reset.focusRing,
        styles.track,
        styles.checkable,
        flat && styles.trackCheckedFlat,
        (busy || reason !== undefined) && styles.trackDisabled,
      )}
    >
      <span
        {...part('lnt-switch__thumb', styles.thumb, checked && styles.thumbChecked)}
        aria-hidden="true"
      />
    </button>
  );

  if (!showLabel) {
    return control;
  }

  return (
    <span {...part(cx('lnt-switch__label', className), styles.label)}>
      {control}
      <span>
        {label}
        {reason !== undefined && (
          <span {...part('lnt-switch__reason', styles.reason)}>
            {reason}
          </span>
        )}
      </span>
    </span>
  );
};
