import {
  ariaAttr,
  cx,
  part,
  passthrough,
  reset,
  selectStyles as styles,
} from '@linteljs/ui';
import { Fragment, useId } from 'react';

import { groupRuns } from '@utils/listUtils.tsx';

import { Icon } from '@internal';

import type { ListOption } from '@internal';
import type { PassthroughProps } from '@linteljs/ui';
import type { FC } from 'react';

export interface NativeSelectProps extends PassthroughProps {
  readonly options: readonly ListOption[];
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

  return (
    <span
      data-size={size}
      {...passthrough(rest)}
      {...part(cx('lnt-select', className), styles.select)}
    >
      <label htmlFor={id} {...part('lnt-select__label', reset.srOnly)}>{label}</label>
      <select
        id={id}
        value={value ?? ''}
        disabled={disabled}
        aria-invalid={ariaAttr(invalid)}
        onChange={(event) => {
          onValueChange(event.target.value);
        }}
        {...part(
          'lnt-select__control',
          reset.bareButton,
          reset.focusRing,
          styles.control,
          size === 'sm' ? styles.controlSm : styles.controlMd,
          styles.native,
          value === null && styles.valuePlaceholder,
          disabled && styles.controlDisabled,
        )}
      >
        {value === null && (
          <option
            value=""
            disabled
            {...part('lnt-select__option', styles.nativeOption)}
          >
            {placeholder}
          </option>
        )}
        {groupRuns(options).map(({ group, items }) => {
          const run = items.map((option) => {
            return (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                {...part('lnt-select__option', styles.nativeOption)}
              >
                {option.label}
              </option>
            );
          });

          return group === undefined
            ? <Fragment key="ungrouped">{run}</Fragment>
            : <optgroup key={group} label={group}>{run}</optgroup>;
        })}
      </select>
      <span {...part('lnt-select__mark', styles.mark)} aria-hidden="true">
        <Icon name="chevronDown" size={12} />
      </span>
    </span>
  );
};
