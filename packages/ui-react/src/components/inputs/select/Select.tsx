import {
  cx,
  dataAttr,
  field,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  selectStyles as styles,
} from '@burni-ui/design';
import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { useOptionList } from '@hooks/useOptionList.ts';
import {
  FieldNotes,
  Icon,
  LIST_POSITIONING,
  type ListOption,
  OptionPanel,
} from '@internal';
import { usePresence } from '@utils/presenceUtils.ts';
import { machinePart } from '@utils/propsUtils.ts';
import { normalizeProps } from '@zag-js/react';
import * as select from '@zag-js/select';
import { omit } from 'es-toolkit';
import {
  type FC,
  type ReactNode,
  useId,
  useMemo,
} from 'react';

import { useMaterialTier } from '../../layout/material/Material.tsx';

import { SelectValue } from './partials/SelectValue.tsx';

import type { Props as MachineProps } from '@zag-js/select';

export type SelectOption = ListOption;

type Reshaped
  = | 'id'
    | 'composite'
    | 'dir'
    | 'ids'
    | 'collection'
    | 'positioning'
    | 'scrollToIndexFn'
    | 'value'
    | 'defaultValue'
    | 'multiple'
    | 'onValueChange'
    | 'onOpenChange'
    | 'translations';

export interface SelectProps extends PassthroughProps, Omit<MachineProps, Reshaped> {
  readonly options: readonly SelectOption[];
  readonly value: string | null;
  readonly onValueChange: (value: string | null) => void;
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  readonly placeholder?: string | undefined;
  readonly size?: 'sm' | 'md' | undefined;
  readonly name?: string | undefined;
  readonly required?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  readonly invalid?: boolean | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  // A first load: replaces the list rather than showing an empty one, which says the wrong thing.
  readonly loading?: ReactNode;
  // Windows the list instead of drawing it whole. For a list that arrives from somewhere and can
  // be long; a list you can count is cheaper drawn.
  readonly async?: boolean | undefined;
  readonly onOpenChange?: ((open: boolean) => void)
    | undefined;
  readonly className?: string | undefined;
}

export const Select: FC<SelectProps> = ({
  options,
  value,
  onValueChange,
  label,
  hideLabel = false,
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
  onOpenChange,
  closeOnSelect = true,
  loopFocus = false,
  // The element's id, which the machine would otherwise take for its own.
  id: elementId,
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
    const values = value === null ? [] : [value];

    return values;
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
  const [machineProps, elementProps] = select.splitProps(rest);

  const service = useMachine(select.machine, {
    ...omit(machineProps, ['composite']),
    id,
    ids: { root: elementId },
    closeOnSelect,
    loopFocus,
    onOpenChange: (details) => {
      onOpenChange?.(details.open);
    },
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
  const chosen = options
    .find((option) => {
      return option.value === value;
    });

  const waiting: SelectOption = {
    value: '',
    label: placeholder,
  };

  const labels = [waiting, ...options];

  const rootProps = machinePart(api.getRootProps(), cx('burni-select', className), styles.select);
  const labelProps = machinePart(
    api.getLabelProps(),
    'burni-select__label',
    field.label,
    styles.label,
    hideLabel && reset.srOnly,
  );
  const triggerProps = machinePart(
    api.getTriggerProps(),
    'burni-select__control',
    reset.bareButton,
    styles.control,
    size === 'sm' && styles.controlSm,
    size === 'md' && styles.controlMd,
    api.open && styles.controlExpanded,
    disabled && styles.controlDisabled,
    described.invalid && styles.controlInvalid,
  );

  return (
    <span
      {...rootProps}
      data-size={size}
      data-open={dataAttr(api.open)}
      {...passthrough(elementProps)}
    >
      <span
        {...labelProps}
      >
        {label}
      </span>
      <select {...api.getHiddenSelectProps()}>
        {chosen !== undefined && <option value={chosen.value}>{chosen.label}</option>}
      </select>
      <button
        type="button"
        {...described.getDescribedProps()}
        {...triggerProps}
        data-placeholder={dataAttr(chosen === undefined)}
      >
        <span {...part('burni-select__values', styles.valueStack)}>
          <SelectValue label={chosen?.label ?? placeholder} waiting={chosen === undefined} />
          {!async && labels
            .map((option) => {
              return (
                <span
                  key={option.value}
                  aria-hidden="true"
                  {...part('burni-select__ghost', styles.value, styles.valueGhost)}
                >
                  {option.label}
                </span>
              );
            })}
        </span>
      </button>

      <span
        {...part('burni-select__mark', styles.mark, !hideLabel && styles.markBelowLabel, api.open && styles.markOpen)}
        aria-hidden="true"
      >
        <Icon name="chevronDown" size={12} />
      </span>

      <FieldNotes
        api={described}
        hint={hint}
        error={error}
        style={field.notesFlush}
      />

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
