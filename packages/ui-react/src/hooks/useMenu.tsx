import { useMaterialTier } from '@components/layout/material/Material.tsx';
import { MenuPanel } from '@components/navigation/menu/partials/MenuPanel.tsx';
import { portal } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';
import { raisedPositioner } from '@utils/propsUtils.ts';
import * as menu from '@zag-js/menu';
import { normalizeProps } from '@zag-js/react';
import { type ReactNode, useId } from 'react';

import { useMachine } from './useMachine.ts';

import type {
  MenuApi,
  MenuItem,
  MenuSettings,
} from '@components/navigation/menu/Menu.tsx';
import type { Props as MachineProps } from '@zag-js/menu';

type Reshaped =
  | 'id'
  | 'composite'
  | 'dir'
  | 'ids'
  | 'positioning'
  | 'onSelect'
  | 'onOpenChange'
  | 'anchorPoint'
  | 'aria-label'
  | 'triggerValue'
  | 'defaultTriggerValue'
  | 'onTriggerValueChange';

export interface MenuOptions extends Omit<MachineProps, Reshaped> {
  readonly items: readonly MenuItem[];
  readonly onSelect: (value: string) => void;
  readonly onOpenChange?: ((open: boolean) => void)
    | undefined;
}

export interface MenuAnchor {
  readonly ids: NonNullable<MachineProps['ids']>;
  readonly positioning: NonNullable<MachineProps['positioning']>;
  // Names the menu where no button does.
  readonly label?: string | undefined;
  readonly className?: string | undefined;
}

export interface MenuParts {
  readonly api: MenuApi;
  readonly mounted: boolean;
  readonly surface: ReactNode;
}

export const useMenu = ({
  items,
  onSelect,
  onOpenChange,
  closeOnSelect = true,
  typeahead = true,
  loopFocus = false,
  ...machineProps
}: MenuOptions, {
  ids,
  positioning,
  label,
  className,
}: MenuAnchor): MenuParts => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';

  const settings: MenuSettings = {
    closeOnSelect,
    typeahead,
    loopFocus,
    onSelect: (details) => {
      onSelect(details.value);
    },
  };

  const service = useMachine(menu.machine, {
    ...machineProps,
    id,
    ids,
    ...settings,
    'aria-label': label,
    'onOpenChange': (details) => {
      onOpenChange?.(details.open);
    },
    'positioning': {
      ...positioning,
      strategy: 'fixed',
    },
  });

  const api = menu.connect(service, normalizeProps);
  const {
    mounted,
    exiting,
    setNode,
  } = usePresence(api.open);

  const positioner = raisedPositioner(api.getPositionerProps());

  // A Card sets backdrop-filter, and only leaving that subtree escapes the stacking context.
  const surface = portal(
    <div {...positioner}>
      <MenuPanel
        ref={setNode}
        api={api}
        service={service}
        items={items}
        settings={settings}
        flat={flat}
        mounted={mounted}
        exiting={exiting}
        className={className}
      />
    </div>,
  );

  const parts = {
    api,
    mounted,
    surface,
  };

  return parts;
};
