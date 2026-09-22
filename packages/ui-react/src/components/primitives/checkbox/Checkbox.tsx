import {
  ariaAttr,
  checkboxInputMarker as inputMarker,
  checkboxStyles as styles,
  cx,
  dataAttr,
  part,
  passthrough,
} from '@linteljs/ui';
import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef } from 'react';

import { Icon } from '@internal';

import type { PassthroughProps } from '@linteljs/ui';
import type { FC, ReactNode } from 'react';

export type CheckedState = boolean | 'indeterminate';

export interface CheckboxProps extends PassthroughProps {
  readonly label: ReactNode;
  readonly checked: CheckedState;
  readonly onCheckedChange: (checked: boolean) => void;
  readonly detail?: ReactNode | undefined;
  readonly size?: 'sm' | 'md' | undefined;
  readonly disabled?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  readonly name?: string | undefined;
  readonly value?: string | undefined;
  readonly className?: string | undefined;
}

export const Checkbox: FC<CheckboxProps> = ({
  label,
  checked,
  onCheckedChange,
  detail,
  size = 'md',
  disabled = false,
  invalid = false,
  name,
  value,
  className,
  ...rest
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  // indeterminate is a property with no attribute, so it can only be set imperatively.
  useEffect(() => {
    if (inputRef.current !== null) {
      inputRef.current.indeterminate = checked === 'indeterminate';
    }
  }, [checked]);

  return (
    <label
      data-size={size}
      data-invalid={dataAttr(invalid)}
      aria-disabled={ariaAttr(disabled)}
      {...passthrough(rest)}
      {...part(
        cx('lnt-checkbox', className),
        styles.root,
        styles[size],
        disabled && styles.disabled,
      )}
    >
      <span
        {...part(
          'lnt-checkbox__box',
          styles.box,
          checked !== false && styles.boxActive,
          checked === true && styles.boxCheckedMark,
          checked === 'indeterminate' && styles.boxIndeterminateMark,
          invalid && styles.boxInvalid,
        )}
      >
        <input
          ref={inputRef}
          type="checkbox"
          name={name}
          value={value}
          disabled={disabled}
          checked={checked === true}
          onChange={(event) => {
            onCheckedChange(event.target.checked);
          }}
          {...stylex.props(styles.input, inputMarker)}
        />
        <Icon
          name="checkboxMark"
          size={16}
          shapeStyle={(tag) => {
            return tag === 'rect' ? styles.markDash : styles.markTick;
          }}
          className={cx('lnt-checkbox__mark', stylex.props(styles.mark).className)}
        />
      </span>
      <span {...part('lnt-checkbox__label', styles.label)}>
        {label}
        {detail !== undefined && (
          <span {...part('lnt-checkbox__detail', styles.detail)}>
            {detail}
          </span>
        )}
      </span>
    </label>
  );
};
