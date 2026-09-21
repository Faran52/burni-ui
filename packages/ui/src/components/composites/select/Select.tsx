import { normalizeProps, useMachine } from '@zag-js/react';
import * as select from '@zag-js/select';
import { useId } from 'react';
import { createPortal } from 'react-dom';

import { cx, passthrough } from '@utils/propsUtils.ts';

import { Icon } from '@internal/icons/Icon.tsx';

import { SelectOptionRow } from './partials/SelectOptionRow.tsx';

import type { PassthroughProps } from '@types';
import type { FC, ReactNode } from 'react';

export interface SelectOption {
  readonly value: string;
  readonly label: string;
  readonly detail?: string | undefined;
  readonly icon?: ReactNode | undefined;
  readonly disabled?: boolean | undefined;
}

export interface SelectProps extends PassthroughProps {
  readonly options: readonly SelectOption[];
  readonly value: string | null;
  readonly onValueChange: (value: string) => void;
  readonly label: string;
  readonly placeholder?: string | undefined;
  readonly size?: 'sm' | 'md' | undefined;
  readonly disabled?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  readonly className?: string | undefined;
}

export const Select: FC<SelectProps> = ({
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
  const collection = select.collection({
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

  const service = useMachine(select.machine, {
    id,
    collection,
    value: value === null ? [] : [value],
    disabled,
    invalid,
    onValueChange: (details) => {
      const next = details.value[0];

      if (next !== undefined) {
        onValueChange(next);
      }
    },
  });

  const api = select.connect(service, normalizeProps);
  const chosen = options.find((option) => {
    return option.value === value;
  });

  return (
    <span
      className={cx('lnt-select', className)}
      data-size={size}
      data-open={api.open || undefined}
      {...passthrough(rest)}
    >
      <span {...api.getRootProps()}>
        <span {...api.getLabelProps()} className="lnt-sr">{label}</span>
        <button
          {...api.getTriggerProps()}
          className="lnt-select__control"
          data-placeholder={chosen === undefined ? '' : undefined}
        >
          <span className="lnt-select__value">{chosen?.label ?? placeholder}</span>
        </button>
      </span>

      <span className="lnt-select__mark" aria-hidden="true"><Icon name="chevronDown" /></span>

      {/* A Card sets backdrop-filter, and a filter creates a stacking context that no z-index and
          no position:fixed escapes. Only leaving the subtree works. */}
      {createPortal(
        <div {...api.getPositionerProps()}>
          <div className="lnt-listbox lnt-material">
            <ul {...api.getContentProps()} className="lnt-listbox__list">
              {options.map((option) => {
                return <SelectOptionRow key={option.value} api={api} option={option} />;
              })}
            </ul>
          </div>
        </div>,
        document.body,
      )}
    </span>
  );
};
