import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';

import { cx, passthrough } from '@utils/propsUtils.ts';

import { Icon } from '@internal';
import { reset } from '@internal/reset/Reset.stylex.ts';

import { styles } from './Select.stylex.ts';

import type { PassthroughProps } from '@types';
import type { FC } from 'react';
import type { SelectOption } from './Select.tsx';

export interface NativeSelectProps extends PassthroughProps {
  readonly options: readonly SelectOption[];
  readonly value: string | null;
  readonly onValueChange: (value: string) => void;
  readonly label: string;
  // Dimmer than a value, so an empty control does not read as filled in.
  readonly placeholder?: string | undefined;
  readonly size?: 'sm' | 'md' | undefined;
  readonly disabled?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  readonly className?: string | undefined;
}

export const NativeSelect: FC<NativeSelectProps> = ({
  options,
  value,
  onValueChange,
  label,
  placeholder = 'Choose',
  size = 'md',
  disabled = false,
  invalid = false,
  className,
  ...rest
}) => {
  const id = useId();
  const rootProps = stylex.props(styles.select);
  const controlProps = stylex.props(
    reset.bareButton,
    reset.focusRing,
    styles.control,
    size === 'sm' ? styles.controlSm : styles.controlMd,
    styles.native,
    value === null && styles.valuePlaceholder,
    disabled && styles.controlDisabled,
  );
  const markProps = stylex.props(styles.mark);
  const optionProps = stylex.props(styles.nativeOption);
  const labelProps = stylex.props(reset.srOnly);

  return (
    <span
      data-size={size}
      {...passthrough(rest)}
      {...rootProps}
      className={cx('lnt-select', rootProps.className, className)}
    >
      <label htmlFor={id} {...labelProps}>{label}</label>
      <select
        id={id}
        value={value ?? ''}
        disabled={disabled}
        aria-invalid={invalid || undefined}
        onChange={(event) => {
          onValueChange(event.target.value);
        }}
        {...controlProps}
        className={cx('lnt-select__control', controlProps.className)}
      >
        {value === null && (
          <option value="" disabled {...optionProps}>{placeholder}</option>
        )}
        {options.map((option) => {
          return (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
              {...optionProps}
            >
              {option.label}
            </option>
          );
        })}
      </select>
      <span {...markProps} className={cx('lnt-select__mark', markProps.className)} aria-hidden="true">
        <Icon name="chevronDown" size={12} />
      </span>
    </span>
  );
};
