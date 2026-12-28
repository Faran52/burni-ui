import {
  ariaAttr,
  cx,
  groupRuns,
  listboxStyles as styles,
  optionStyles,
  passthrough,
  reset,
} from '@linteljs/design';
import * as listbox from '@zag-js/listbox';
import { mergeProps, normalizeProps } from '@zag-js/react';
import {
  Fragment,
  useId,
  useMemo,
} from 'react';

import { machinePart } from '@utils/propsUtils.ts';

import { useMachine } from '@hooks/useMachine.ts';

import { Option } from '@internal';

import type { ListOption } from '@internal';
import type { PassthroughProps } from '@linteljs/design';
import type { SelectionMode } from '@zag-js/listbox';
import type { FC, ReactNode } from 'react';

export interface ListboxProps extends PassthroughProps {
  readonly options: readonly ListOption[];
  // Controlled, and a list even when only one of them can be chosen.
  readonly value: readonly string[];
  readonly onValueChange: (value: readonly string[]) => void;
  // Names the list. Hidden, it stays the accessible name.
  readonly label: string;
  readonly hideLabel?: boolean | undefined;
  // Extended is the file-manager contract: shift for a run, meta for a scattered set.
  readonly selectionMode?: SelectionMode | undefined;
  readonly disabled?: boolean | undefined;
  readonly deselectable?: boolean | undefined;
  readonly disallowSelectAll?: boolean | undefined;
  readonly loopFocus?: boolean | undefined;
  readonly typeahead?: boolean | undefined;
  readonly selectOnHighlight?: boolean | undefined;
  readonly highlightedValue?: string | null | undefined;
  readonly defaultHighlightedValue?: string | null | undefined;
  readonly onHighlightChange?: ((value: string | null) => void)
    | undefined;
  readonly onSelect?: ((value: string) => void)
    | undefined;
  readonly orientation?: 'horizontal' | 'vertical' | undefined;
  readonly maxHeight?: string | undefined;
  readonly className?: string | undefined;
}

export const Listbox: FC<ListboxProps> = ({
  options,
  value,
  onValueChange,
  label,
  hideLabel = false,
  selectionMode = 'single',
  disabled = false,
  deselectable = false,
  disallowSelectAll = false,
  loopFocus = false,
  typeahead = true,
  selectOnHighlight = false,
  highlightedValue,
  defaultHighlightedValue,
  onHighlightChange,
  onSelect,
  orientation = 'vertical',
  maxHeight = '17rem',
  className,
  ...rest
}) => {
  const id = useId();

  const collection = useMemo(() => {
    return listbox.collection({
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

  const twoLine = useMemo(() => {
    return options.some((option) => {
      return option.detail !== undefined;
    });
  }, [options]);

  const service = useMachine(listbox.machine, {
    id,
    collection,
    value: [...value],
    highlightedValue,
    defaultHighlightedValue,
    selectionMode,
    disabled,
    deselectable,
    disallowSelectAll,
    loopFocus,
    typeahead,
    selectOnHighlight,
    orientation,
    onValueChange: (details) => {
      onValueChange(details.value);
    },
    onHighlightChange: (details) => {
      onHighlightChange?.(details.highlightedValue);
    },
    onSelect: (details) => {
      onSelect?.(details.value);
    },
  });

  const api = listbox.connect(service, normalizeProps);

  const row = (item: ListOption): ReactNode => {
    return (
      <Option
        key={item.value}
        as="div"
        label={item.label}
        detail={item.detail}
        detailLine={twoLine}
        icon={item.icon}
        disabled={item.disabled}
        rowProps={api.getItemProps({
          item,
          highlightOnHover: true,
        })}
        indicatorProps={api.getItemIndicatorProps({ item })}
      />
    );
  };

  return (
    <div
      {...passthrough(rest)}
      {...machinePart(api.getRootProps(), cx('ljd-listbox', className), styles.root)}
    >
      <span
        {...machinePart(
          api.getLabelProps(),
          'ljd-listbox__label',
          styles.label,
          hideLabel && reset.srOnly,
        )}
      >
        {label}
      </span>
      <div
        {...machinePart(
          // Zag 1.44 marks only the options disabled, not the listbox.
          mergeProps(api.getContentProps(), { 'aria-disabled': ariaAttr(disabled) }),
          'ljd-listbox__content',
          reset.focusRing,
          styles.content,
          styles.bound(maxHeight),
          disabled && styles.disabled,
        )}
      >
        {groupRuns(options).map((run, index) => {
          if (run.group === undefined) {
            return (
              <Fragment key={run.items[0]?.value}>
                {run.items.map(row)}
              </Fragment>
            );
          }

          // The run, not the name: a non-contiguous group starts one every time it reappears.
          const groupId = String(index);

          return (
            <div
              key={`group:${groupId}`}
              {...machinePart(
                api.getItemGroupProps({ id: groupId }),
                'ljd-listbox__group',
                styles.group,
              )}
            >
              <div
                {...machinePart(
                  api.getItemGroupLabelProps({ htmlFor: groupId }),
                  'ljd-optgroup__label',
                  optionStyles.groupLabel,
                )}
              >
                {run.group}
              </div>
              {run.items.map(row)}
            </div>
          );
        })}
      </div>
    </div>
  );
};
