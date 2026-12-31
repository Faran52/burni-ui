import {
  ariaAttr,
  cx,
  groupRuns,
  listboxStyles as styles,
  optionStyles,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  surface,
} from '@burni-ui/design';
import { useMachine } from '@hooks/useMachine.ts';
import { type ListOption, Option } from '@internal';
import { machinePart } from '@utils/propsUtils.ts';
import * as listbox from '@zag-js/listbox';
import { mergeProps, normalizeProps } from '@zag-js/react';
import {
  type FC,
  Fragment,
  type ReactNode,
  useId,
  useMemo,
} from 'react';

import { ScrollArea } from '../../layout/scroll-area/ScrollArea.tsx';
import { useInDisabledFieldset } from '../fieldset/Fieldset.tsx';

import type { SelectionMode } from '@zag-js/listbox';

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
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const inDisabledFieldset = useInDisabledFieldset();
  const locked = disabled || inDisabledFieldset;

  const twoLine = useMemo(() => {
    return options
      .some((option) => {
        return option.detail !== undefined;
      });
  }, [options]);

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

  const service = useMachine(listbox.machine, {
    id,
    collection,
    ids: { root: elementId },
    value: [...value],
    highlightedValue,
    defaultHighlightedValue,
    selectionMode,
    disabled: locked,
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

  const rootProps = machinePart(api.getRootProps(), cx('burni-listbox', className), styles.root);
  const labelProps = machinePart(
    api.getLabelProps(),
    'burni-listbox__label',
    styles.label,
    hideLabel && reset.srOnly,
  );
  // Zag 1.50 marks only the options disabled, not the listbox.
  const contentMergedProps = mergeProps(api.getContentProps(), { 'aria-disabled': ariaAttr(locked) });
  const contentPartProps = machinePart(
    contentMergedProps,
    'burni-listbox__content',
    styles.content,
    surface.scrollEdges,
  );

  return (
    <div
      {...passthrough(rest)}
      {...rootProps}
    >
      <span
        {...labelProps}
      >
        {label}
      </span>
      <div {...part('burni-listbox__well', styles.well, disabled && styles.disabled)}>
        <ScrollArea maxHeight={maxHeight} viewportProps={contentPartProps}>
          <div {...part('burni-listbox__rows', styles.rows)}>
            {groupRuns(options)
              .map((run, index) => {
                if (run.group === undefined) {
                  return (
                    <Fragment key={run.items[0]?.value}>
                      {run.items.map(row)}
                    </Fragment>
                  );
                }

                // The run, not the name: a non-contiguous group starts one every time it reappears.
                const groupId = String(index);

                const itemGroupProps = machinePart(
                  api.getItemGroupProps({ id: groupId }),
                  'burni-listbox__group',
                  styles.group,
                );
                const itemGroupLabelProps = machinePart(
                  api.getItemGroupLabelProps({ htmlFor: groupId }),
                  'burni-optgroup__label',
                  optionStyles.groupLabel,
                );

                return (
                  <div
                    key={`group:${groupId}`}
                    {...itemGroupProps}
                  >
                    <div
                      {...itemGroupLabelProps}
                    >
                      {run.group}
                    </div>
                    {run.items.map(row)}
                  </div>
                );
              })}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};
