import {
  cx,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  toggleGroupStyles as styles,
  track,
} from '@burni-ui/design';
import { useField } from '@hooks/useField.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { machinePart } from '@utils/propsUtils.ts';
import { normalizeProps } from '@zag-js/react';
import * as toggleGroup from '@zag-js/toggle-group';
import { omit } from 'es-toolkit';
import { type FC, useId } from 'react';

import { useMaterialTier } from '../material/Material.tsx';

export interface ToggleGroupItem {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean | undefined;
}

export interface ToggleGroupProps extends PassthroughProps {
  readonly items: readonly ToggleGroupItem[];
  // Controlled, and a list even when only one can be on: the machine speaks in sets.
  readonly value: readonly string[];
  readonly onValueChange: (value: string[]) => void;
  // Names the set, since the group draws no label of its own.
  readonly label: string;
  readonly multiple?: boolean | undefined;
  readonly orientation?: 'horizontal' | 'vertical' | undefined;
  // Ignored while `multiple`, which the machine documents.
  readonly deselectable?: boolean | undefined;
  readonly loopFocus?: boolean | undefined;
  readonly rovingFocus?: boolean | undefined;
  readonly disabled?: boolean | undefined;
  // The machine has no form surface at all, so the kit posts the set itself, one input per value.
  readonly name?: string | undefined;
  readonly form?: string | undefined;
  readonly invalid?: boolean | undefined;
  readonly hint?: string | undefined;
  readonly error?: string | undefined;
  readonly className?: string | undefined;
}

export const ToggleGroup: FC<ToggleGroupProps> = ({
  items,
  value,
  onValueChange,
  label,
  multiple = false,
  orientation = 'horizontal',
  deselectable = true,
  loopFocus = true,
  rovingFocus = true,
  disabled = false,
  name,
  form,
  invalid,
  hint,
  error,
  className,
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';
  const described = useField({
    disabled,
    hint,
    error,
    invalid,
  });

  const service = useMachine(toggleGroup.machine, {
    id,
    ids: { root: elementId },
    value: [...value],
    multiple,
    orientation,
    deselectable,
    loopFocus,
    rovingFocus,
    disabled,
    onValueChange: (details) => {
      onValueChange(details.value);
    },
  });
  const api = toggleGroup.connect(service, normalizeProps);

  const reachable = !disabled && items
    .some((item) => {
      return item.disabled !== true;
    });
  const machineProps = api.getRootProps();

  const rootProps = machinePart(
    // Zag 1.49 keeps the root a tab stop when it holds nothing to pass the focus on to.
    reachable ? machineProps : omit(machineProps, ['tabIndex']),
    cx('burni-toggle-group', className),
    track.root,
    orientation === 'vertical' && styles.vertical,
  );

  return (
    <span {...part('burni-toggle-group-field', styles.field)}>
      <div
        aria-label={label}
        {...described.getDescribedProps()}
        {...passthrough(rest)}
        {...rootProps}
      >
        {items
          .map((item) => {
            const state = api.getItemState(item);

            const itemProps = machinePart(
              api.getItemProps(item),
              'burni-toggle-group__item',
              reset.bareButton,
              reset.focusRing,
              track.item,
              state.pressed && track.itemSelected,
              state.pressed && track.itemStill,
              state.pressed && flat && track.itemStillFlat,
              state.disabled && track.itemDisabled,
            );

            return (
              <button
                key={item.value}
                type="button"
                {...itemProps}
              >
                {item.label}
              </button>
            );
          })}
      </div>
      {value
        .map((selected) => {
          return (
            <input
              key={selected}
              type="hidden"
              name={name}
              value={selected}
              form={form}
              disabled={disabled}
            />
          );
        })}
      {described.showHint && <span {...described.getHintProps()}>{hint}</span>}
      {described.showError && <span {...described.getErrorProps()}>{error}</span>}
    </span>
  );
};
