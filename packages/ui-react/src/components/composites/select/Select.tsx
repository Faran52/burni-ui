import {
  cx,
  dataAttr,
  part,
  passthrough,
  reset,
  selectStyles as styles,
} from '@linteljs/design';
import { normalizeProps } from '@zag-js/react';
import * as select from '@zag-js/select';
import { useId, useMemo } from 'react';

import { usePresence } from '@utils/presenceUtils.ts';
import { machinePart } from '@utils/propsUtils.ts';

import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { useOptionList } from '@hooks/useOptionList.ts';
import { useMaterialTier } from '@primitives/material/Material.tsx';

import {
  Icon,
  LIST_POSITIONING,
  OptionPanel,
} from '@internal';

import type { ListOption } from '@internal';
import type { PassthroughProps } from '@linteljs/design';
import type { FC, ReactNode } from 'react';

export type SelectOption = ListOption;

export interface SelectProps extends PassthroughProps {
  readonly options: readonly SelectOption[];
  readonly value: string | null;
  readonly onValueChange: (value: string | null) => void;
  readonly label: string;
  readonly placeholder?: string | undefined;
  readonly size?: 'sm' | 'md' | undefined;
  readonly name?: string | undefined;
  readonly required?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  // A first load: replaces the list rather than showing an empty one, which says the wrong thing.
  readonly loading?: ReactNode | undefined;
  // Windows the list instead of drawing it whole. For a list that arrives from somewhere and can
  // be long; a list you can count is cheaper drawn.
  readonly async?: boolean | undefined;
  readonly className?: string | undefined;
}

export const Select: FC<SelectProps> = ({
  options,
  value,
  onValueChange,
  label,
  placeholder = 'Choose',
  size = 'md',
  name,
  required,
  disabled = false,
  invalid,
  hint,
  error,
  loading,
  async = false,
  className,
  ...rest
}) => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';
  const described = useField({
    size,
    disabled,
    hint,
    error,
    invalid,
  });
  const selected = useMemo(() => {
    return value === null ? [] : [value];
  }, [value]);

  const collection = useMemo(() => {
    return select.collection({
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
  }, [options]);

  const list = useOptionList(options, async);
  const service = useMachine(select.machine, {
    id,
    collection,
    positioning: LIST_POSITIONING,
    scrollToIndexFn: list.scrollToIndex,
    value: selected,
    name,
    required,
    disabled,
    invalid: described.invalid,
    onValueChange: (details) => {
      onValueChange(details.value[0] ?? null);
    },
  });

  const api = select.connect(service, normalizeProps);
  const {
    mounted,
    exiting,
    setNode,
  } = usePresence(api.open);
  const chosen = options.find((option) => {
    return option.value === value;
  });

  return (
    <span
      {...machinePart(api.getRootProps(), cx('ljd-select', className), styles.select)}
      data-size={size}
      data-open={dataAttr(api.open)}
      data-invalid={dataAttr(described.invalid)}
      {...passthrough(rest)}
    >
      <span
        {...machinePart(api.getLabelProps(), 'ljd-select__label', reset.srOnly)}
      >
        {label}
      </span>
      <select {...api.getHiddenSelectProps()}>
        {chosen !== undefined && <option value={chosen.value}>{chosen.label}</option>}
      </select>
      <button
        {...described.getDescribedProps()}
        {...machinePart(
          api.getTriggerProps(),
          'ljd-select__control',
          reset.bareButton,
          styles.control,
          size === 'sm' && styles.controlSm,
          size === 'md' && styles.controlMd,
          api.open && styles.controlExpanded,
          disabled && styles.controlDisabled,
          described.invalid && styles.controlInvalid,
        )}

        data-placeholder={dataAttr(chosen === undefined)}
      >
        <span {...part('ljd-select__values', styles.valueStack)}>
          <span {...part('ljd-select__value', styles.value, chosen === undefined && styles.valuePlaceholder)}>
            {chosen?.label ?? placeholder}
          </span>
          {!async && options.map((option) => {
            return (
              <span
                key={option.value}
                aria-hidden="true"
                {...part('ljd-select__ghost', styles.value, styles.valueGhost)}
              >
                {option.label}
              </span>
            );
          })}
        </span>
      </button>

      <span
        {...part('ljd-select__mark', styles.mark, api.open && styles.markOpen)}
        aria-hidden="true"
      >
        <Icon name="chevronDown" size={12} />
      </span>

      {described.showHint && <span {...described.getHintProps()}>{hint}</span>}
      {described.showError && <span {...described.getErrorProps()}>{error}</span>}

      <OptionPanel
        api={api}
        list={list}
        ref={setNode}
        mounted={mounted}
        exiting={exiting}
        flat={flat}
        loading={loading}
      />
    </span>
  );
};
