import { useEffect, useRef } from 'react';

import { cx, passthrough } from '@utils/propsUtils.ts';

import { Icon } from '@internal/icons/Icon.tsx';

import type { PassthroughProps } from '@types';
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
      className={cx('lnt-checkbox', className)}
      data-size={size}
      data-invalid={invalid || undefined}
      aria-disabled={disabled || undefined}
      {...passthrough(rest)}
    >
      <span className="lnt-checkbox__box">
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
        />
        <Icon name="checkboxMark" className="lnt-checkbox__mark" />
      </span>
      <span className="lnt-checkbox__label">
        {label}
        {detail !== undefined && <span className="lnt-checkbox__detail">{detail}</span>}
      </span>
    </label>
  );
};
