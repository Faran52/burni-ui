import {
  autocompleteOpenMarker as openMarker,
  autocompleteStyles as styles,
  cx,
  dataAttr,
  field,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  selectStyles as listbox,
} from '@burni-ui/design';
import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { useOptionList } from '@hooks/useOptionList.ts';
import {
  FieldNotes,
  Icon,
  LIST_POSITIONING,
  type ListOption,
  Option,
  OptionPanel,
} from '@internal';
import { usePresence } from '@utils/presenceUtils.ts';
import { machinePart } from '@utils/propsUtils.ts';
import * as combobox from '@zag-js/combobox';
import { normalizeProps } from '@zag-js/react';
import { compact, omit } from 'es-toolkit';
import {
  type FC,
  useEffect,
  useEffectEvent,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

import { Spinner } from '../../feedback/spinner/Spinner.tsx';
import { useMaterialTier } from '../../layout/material/Material.tsx';

import type { Props as MachineProps } from '@zag-js/combobox';

type Reshaped =
  | 'id'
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
  | 'inputValue'
  | 'defaultInputValue'
  | 'onInputValueChange'
  | 'allowCustomValue'
  | 'onOpenChange'
  | 'translations';

export interface AutocompleteProps extends PassthroughProps, Omit<MachineProps, Reshaped> {
  readonly options: readonly ListOption[];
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
  // Pass it and filtering is yours, so the list can be remote.
  readonly onInputChange?: ((text: string) => void)
    | undefined;
  // Offers what was typed as a row rather than as a hint.
  readonly allowCustom?: boolean | undefined;
  // A spinner in the field, never an empty list, which says the wrong thing.
  readonly loading?: boolean | undefined;
  readonly emptyLabel?: string | undefined;
  readonly loadingLabel?: string | undefined;
  readonly toggleLabel?: string | undefined;
  // Names the row that offers what was typed. The caller translates it.
  readonly createLabel?: ((value: string) => string)
    | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  // Windows the list instead of drawing it whole. For a list that arrives from somewhere and can
  // be long; a list you can count is cheaper drawn.
  readonly async?: boolean | undefined;
  readonly onOpenChange?: ((open: boolean) => void)
    | undefined;
  readonly className?: string | undefined;
}

const addLabel = (value: string): string => {
  return `Add ${value}`;
};

export const Autocomplete: FC<AutocompleteProps> = ({
  options,
  value,
  onValueChange,
  label,
  hideLabel = false,
  placeholder,
  size = 'md',
  name,
  required,
  disabled = false,
  invalid,
  onInputChange,
  allowCustom = false,
  loading = false,
  emptyLabel = 'No matches',
  loadingLabel = 'Searching',
  toggleLabel = 'Show options',
  createLabel = addLabel,
  hint,
  error,
  async = false,
  className,
  onOpenChange,
  closeOnSelect = true,
  loopFocus = true,
  openOnClick = false,
  openOnChange = true,
  openOnKeyPress = true,
  inputBehavior = 'none',
  selectionBehavior = 'replace',
  // The element's id, which the machine would otherwise take for its own.
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';
  const [typed, setTyped] = useState('');
  const described = useField({
    hideLabel,
    size,
    disabled,
    hint,
    error,
    invalid,
  });

  const selected = useMemo(() => {
    const chosen = value === null ? [] : [value];

    return chosen;
  }, [value]);

  /*
   * The row offering what was typed is a member of the collection, not markup beside it. The
   * machine highlights and selects out of the collection only, so a row outside it can be clicked
   * and never reached by Arrow or Enter.
   */
  const custom = useMemo(() => {
    const text = typed.trim();
    const lowered = text.toLowerCase();
    const exists = options
      .some((entry) => {
        return entry.label.toLowerCase() === lowered;
      });

    const row: ListOption = {
      value: text,
      label: text,
    };

    return allowCustom && text !== '' && !exists ? row : undefined;
  }, [
    allowCustom,
    options,
    typed,
  ]);

  const collection = useMemo(() => {
    return combobox.collection({
      items: custom === undefined ? [...options] : [...options, custom],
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
  }, [custom, options]);

  const list = useOptionList(options, async);
  const [machineProps, elementProps] = combobox.splitProps(rest);

  const service = useMachine(combobox.machine, {
    ...omit(machineProps, [
      'composite',
      'defaultValue',
      'defaultInputValue',
    ]),
    id,
    ids: { root: elementId },
    closeOnSelect,
    loopFocus,
    openOnClick,
    openOnChange,
    openOnKeyPress,
    inputBehavior,
    selectionBehavior,
    onOpenChange: (details) => {
      onOpenChange?.(details.open);
    },
    collection,
    positioning: LIST_POSITIONING,
    scrollToIndexFn: list.scrollToIndex,
    disabled,
    invalid: described.invalid,
    allowCustomValue: allowCustom,
    value: selected,
    required,
    onValueChange: (details) => {
      onValueChange(details.value[0] ?? null);
    },
    placeholder,
    onInputValueChange: (details) => {
      setTyped(details.inputValue);
      onInputChange?.(details.inputValue);
    },
  });

  const api = combobox.connect(service, normalizeProps);
  const {
    mounted,
    exiting,
    setNode,
  } = usePresence(api.open);

  const inputRef = useRef<HTMLInputElement>(null);
  const clear = useEffectEvent(() => {
    api.clearValue();
  });

  // Zag 1.50's combobox has no trackFormControl, unlike select: a form reset never reaches it.
  useEffect(() => {
    const listening = new AbortController();
    const { signal } = listening;

    const onReset = (): void => {
      clear();
    };

    compact([inputRef.current])
      .forEach(({ form }) => {
        form?.addEventListener('reset', onReset, { signal });
      });

    return () => {
      listening.abort();
    };
  }, []);

  const rootProps = machinePart(
    api.getRootProps(),
    cx('burni-autocomplete', className),
    openMarker,
    field.root,
    field.column,
    styles.root,
  );
  const labelProps = machinePart(api.getLabelProps(), 'burni-field__label', field.label, hideLabel && reset.srOnly);
  const controlProps = machinePart(
    api.getControlProps(),
    'burni-input',
    field.shell,
    field[size],
    described.invalid && field.invalid,
    disabled && field.disabled,
  );
  const inputProps = machinePart(api.getInputProps(), 'burni-input__control', reset.bareInput, field.control);
  const triggerProps = machinePart(
    api.getTriggerProps(),
    'burni-autocomplete__toggle',
    reset.bareButton,
    reset.focusRing,
    styles.toggle,
  );

  return (
    <div
      {...rootProps}
      data-open={dataAttr(api.open)}
      {...passthrough(elementProps)}
    >
      <label
        {...labelProps}
      >
        {label}
      </label>
      <div
        {...controlProps}
        data-size={size}
      >
        <input
          ref={inputRef}
          {...described.getDescribedProps()}
          {...inputProps}
        />
        {/* Zag's own input would post the label; the form gets the value. */}
        {value !== null && (
          <input
            type="hidden"
            name={name}
            form={machineProps.form}
            disabled={disabled}
            value={value}
          />
        )}
        {loading
          ? <Spinner size="sm" />
          : (
              <button
                type="button"
                {...triggerProps}
                aria-label={toggleLabel}
              >
                <Icon name="chevronDown" size={12} />
              </button>
            )}
      </div>

      <FieldNotes
        api={described}
        hint={hint}
        error={error}
      />

      <OptionPanel
        api={api}
        list={list}
        ref={setNode}
        mounted={mounted}
        exiting={exiting}
        flat={flat}
        query={api.inputValue}
        loading={loading
          ? (
              <>
                <Spinner size="sm" />
                {loadingLabel}
              </>
            )
          : undefined}
      >
        {/* Offered as a row rather than as a hint, because a hint is something to read and a
            row is something to choose. */}
        {custom !== undefined && (
          <Option
            label={createLabel(custom.value)}
            detailLine={list.twoLine}
            style={styles.create}
            rowProps={api.getItemProps({ item: custom })}
          />
        )}

        {options.length === 0 && custom === undefined && (
          <div {...part('burni-listbox__empty', listbox.listboxEmpty)}>{emptyLabel}</div>
        )}
      </OptionPanel>
    </div>
  );
};
