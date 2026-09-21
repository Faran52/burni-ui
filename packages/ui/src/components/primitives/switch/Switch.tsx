import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef } from 'react';

import { squashThumb, travel } from '@utils/motionUtils.ts';
import { cx, passthrough } from '@utils/propsUtils.ts';

import { useMaterialTier } from '@primitives/material/Material.tsx';

import { reset } from '@internal/reset/Reset.stylex.ts';

import { styles, vars } from './Switch.stylex.ts';

import type { PassthroughProps } from '@types';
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

  const trackProps = stylex.props(
    reset.bareButton,
    reset.focusRing,
    styles.track,
    styles.checkable,
    flat && styles.trackCheckedFlat,
    (busy || reason !== undefined) && styles.trackDisabled,
  );
  const thumbProps = stylex.props(styles.thumb, checked && styles.thumbChecked);
  const labelProps = stylex.props(styles.label);
  const reasonProps = stylex.props(styles.reason);

  const control = (
    <button
      ref={ref}
      type="button"
      role="switch"
      aria-checked={checked}
      data-checked={checked ? '' : undefined}
      aria-label={showLabel ? undefined : label}
      aria-disabled={busy || reason !== undefined || undefined}
      onPointerDown={() => {
        squashThumb(ref.current, true);
      }}
      onPointerUp={() => {
        squashThumb(ref.current, false);
      }}
      onPointerLeave={() => {
        squashThumb(ref.current, false);
      }}
      onClick={() => {
        onChange(!checked);
      }}
      {...passthrough(rest)}
      {...trackProps}
      className={cx('lnt-switch', trackProps.className, showLabel ? undefined : className)}
    >
      <span
        {...thumbProps}
        className={cx('lnt-switch__thumb', thumbProps.className)}
        aria-hidden="true"
      />
    </button>
  );

  if (!showLabel) {
    return control;
  }

  return (
    <span {...labelProps} className={cx('lnt-switch__label', labelProps.className, className)}>
      {control}
      <span>
        {label}
        {reason !== undefined && (
          <span {...reasonProps} className={cx('lnt-switch__reason', reasonProps.className)}>
            {reason}
          </span>
        )}
      </span>
    </span>
  );
};
