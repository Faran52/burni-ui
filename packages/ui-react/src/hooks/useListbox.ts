import * as listbox from '@zag-js/listbox';
import { normalizeProps, type PropTypes } from '@zag-js/react';
import { useId, useMemo } from 'react';

import { useMachine } from './useMachine.ts';

import type { ListOption } from '@internal';
import type { Api, Props as MachineProps } from '@zag-js/listbox';

export interface ListboxOptions extends Omit<MachineProps<ListOption>, 'id' | 'collection'> {
  readonly options: readonly ListOption[];
}

// The one place the machine is set up, for Listbox and for the columns of a time.
export const useListbox = ({
  options,
  selectionMode = 'single',
  ...machineProps
}: ListboxOptions): Api<PropTypes> => {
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

  const service = useMachine(listbox.machine, {
    ...machineProps,
    selectionMode,
    id,
    collection,
  });

  return listbox.connect(service, normalizeProps);
};
