import * as stylex from '@stylexjs/stylex';
import * as combobox from '@zag-js/combobox';
import { normalizeProps, useMachine } from '@zag-js/react';
import { useId } from 'react';
import { createPortal } from 'react-dom';

import { cx, passthrough } from '@utils/propsUtils.ts';

import { styles as field } from '@primitives/input/Input.stylex.ts';
import { styles as material } from '@primitives/material/Material.stylex.ts';
import { useMaterialTier } from '@primitives/material/Material.tsx';
import { Spinner } from '@primitives/spinner/Spinner.tsx';

import { Icon } from '@internal/icons/Icon.tsx';
import { Option } from '@internal/option/Option.tsx';
import { reset } from '@internal/reset/Reset.stylex.ts';

import { openMarker, styles } from './Autocomplete.stylex.ts';

import type { SelectOption } from '@composites/select/Select.tsx';
import type { PassthroughProps } from '@types';
import type { ReactNode } from 'react';

export interface AutocompleteProps extends PassthroughProps {
  readonly options: readonly SelectOption[];
  readonly value: string | null;
  readonly onValueChange: (value: string) => void;
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  readonly placeholder?: string | undefined;
  readonly size?: 'sm' | 'md' | undefined;
  readonly disabled?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  // Pass it and filtering is yours, so the list can be remote.
  readonly onInputChange?: ((text: string) => void)
    | undefined;
  // Offers what was typed as a row rather than as a hint.
  readonly allowCustom?: boolean | undefined;
  // A spinner in the field, never an empty list, which says the wrong thing.
  readonly loading?: boolean | undefined;
  readonly emptyLabel?: string | undefined;
  readonly toggleLabel?: string | undefined;
  readonly className?: string | undefined;
}

export const Autocomplete = ({
  options,
  value,
  onValueChange,
  label,
  hideLabel = false,
  placeholder,
  size = 'md',
  disabled = false,
  invalid = false,
  onInputChange,
  allowCustom = false,
  loading = false,
  emptyLabel = 'No matches',
  toggleLabel = 'Show options',
  className,
  ...rest
}: AutocompleteProps): ReactNode => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';

  const collection = combobox.collection({
    items: [...options],
    itemToString: (item) => {
      return item.label;
    },
    itemToValue: (item) => {
      return item.value;
    },
    isItemDisabled: (item) => {
      return item.disabled === true;
    },
  });

  const service = useMachine(combobox.machine, {
    id,
    collection,
    disabled,
    invalid,
    allowCustomValue: allowCustom,
    value: value === null ? [] : [value],
    onValueChange: (details) => {
      const next = details.value[0];

      if (next !== undefined) {
        onValueChange(next);
      }
    },
    onInputValueChange: (details) => {
      onInputChange?.(details.inputValue);
    },
  });

  const api = combobox.connect(service, normalizeProps);
  const rootProps = stylex.props(openMarker, styles.root);
  const fieldProps = stylex.props(
    field.root,
    field[size],
    styles.field,
    invalid && field.invalid,
    disabled && field.disabled,
  );
  const controlProps = stylex.props(reset.bareButton, field.control);
  const toggleProps = stylex.props(reset.bareButton, reset.focusRing, styles.toggle);
  const labelProps = stylex.props(field.label, hideLabel && reset.srOnly);
  const listboxProps = stylex.props(
    material.surface,
    flat && material.surfaceFlat,
    styles.listbox,
  );
  const emptyProps = stylex.props(styles.empty);

  return (
    <div
      {...api.getRootProps()}
      data-open={api.open ? '' : undefined}
      {...passthrough(rest)}
      {...rootProps}
      className={cx('lnt-autocomplete', rootProps.className, className)}
    >
      <label {...api.getLabelProps()} {...labelProps}>{label}</label>
      <div
        {...api.getControlProps()}
        {...fieldProps}
        data-size={size}
        className={cx('lnt-input', fieldProps.className)}
      >
        <input
          {...api.getInputProps()}
          placeholder={placeholder}
          {...controlProps}
          className={cx('lnt-input__control', controlProps.className)}
        />
        {loading
          ? <Spinner size="sm" />
          : (
              <button
                {...api.getTriggerProps()}
                aria-label={toggleLabel}
                {...toggleProps}
                className={cx('lnt-autocomplete__toggle', toggleProps.className)}
              >
                <Icon name="chevronDown" />
              </button>
            )}
      </div>

      {createPortal(
        <div {...api.getPositionerProps()}>
          <ul
            {...api.getContentProps()}
            {...listboxProps}
            className={cx('lnt-listbox', listboxProps.className)}
          >
            {options.length === 0
              ? (
                  <li {...emptyProps} className={cx('lnt-listbox__empty', emptyProps.className)}>
                    {emptyLabel}
                  </li>
                )
              : options.map((option) => {
                  return (
                    <Option
                      key={option.value}
                      label={option.label}
                      detail={option.detail}
                      icon={option.icon}
                      disabled={option.disabled}
                      selectable
                      rowProps={api.getItemProps({ item: option })}
                      indicatorProps={api.getItemIndicatorProps({ item: option })}
                    />
                  );
                })}
          </ul>
        </div>,
        document.body,
      )}
    </div>
  );
};
