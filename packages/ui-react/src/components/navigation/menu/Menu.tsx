import {
  type Intent,
  passthrough,
  type PassthroughProps,
} from '@burni-ui/design';
import { useMachine } from '@hooks/useMachine.ts';
import { portal } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';
import * as menu from '@zag-js/menu';
import { normalizeProps } from '@zag-js/react';
import { omit } from 'es-toolkit';
import {
  type FC,
  type ReactNode,
  useId,
} from 'react';

import {
  Button,
  type ButtonSize,
  type ButtonVariant,
} from '../../general/button/Button.tsx';
import { useMaterialTier } from '../../layout/material/Material.tsx';

import { MenuPanel } from './partials/MenuPanel.tsx';

import type { Props as MachineProps } from '@zag-js/menu';

export type MenuApi = menu.Api;

export type MenuService = menu.Service;

// What every level of the menu shares: a submenu is a machine of its own and inherits nothing.
export interface MenuSettings {
  readonly closeOnSelect: boolean;
  readonly typeahead: boolean;
  readonly loopFocus: boolean;
  readonly onSelect: NonNullable<MachineProps['onSelect']>;
}

export interface MenuItem {
  readonly value: string;
  readonly label: string;
  readonly detail?: string | undefined;
  readonly icon?: ReactNode;
  // The menu never binds it: the app already did.
  readonly hint?: string | undefined;
  readonly intent?: Intent | undefined;
  readonly disabled?: boolean | undefined;
  // Starts a group. The label prints above the first item carrying it.
  readonly group?: string | undefined;
  // Pass it and the row is a state rather than a command.
  readonly checked?: boolean | undefined;
  readonly exclusive?: boolean | undefined;
  // The row becomes the trigger and stays lit while the child shows.
  readonly items?: readonly MenuItem[] | undefined;
}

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

export interface MenuProps extends PassthroughProps, Omit<MachineProps, Reshaped> {
  readonly items: readonly MenuItem[];
  readonly onSelect: (value: string) => void;
  // Content, not the button: the machine props have to land on the control.
  readonly trigger: ReactNode;
  readonly size?: ButtonSize | undefined;
  readonly variant?: ButtonVariant | undefined;
  // Required when the trigger has no text of its own.
  readonly label?: string | undefined;
  // Logical, so it flips in Arabic.
  readonly align?: 'start' | 'end' | undefined;
  readonly onOpenChange?: ((open: boolean) => void)
    | undefined;
  readonly className?: string | undefined;
}

export const Menu: FC<MenuProps> = ({
  items,
  onSelect,
  trigger,
  size = 'md',
  variant = 'subtle',
  label,
  align = 'start',
  className,
  onOpenChange,
  closeOnSelect = true,
  typeahead = true,
  loopFocus = false,
  // The element's id, which the machine would otherwise take for its own.
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';

  const [machineProps, elementProps] = menu.splitProps(rest);

  const settings: MenuSettings = {
    closeOnSelect,
    typeahead,
    loopFocus,
    onSelect: (details) => {
      onSelect(details.value);
    },
  };

  const service = useMachine(menu.machine, {
    ...omit(machineProps, ['composite']),
    id,
    ids: { trigger: elementId },
    ...settings,
    onOpenChange: (details) => {
      onOpenChange?.(details.open);
    },
    positioning: {
      placement: align === 'end' ? 'bottom-end' : 'bottom-start',
      gutter: 6,
      strategy: 'fixed',
    },
  });

  const api = menu.connect(service, normalizeProps);
  const {
    mounted,
    exiting,
    setNode,
  } = usePresence(api.open);
  const positioner = api.getPositionerProps();

  return (
    <>
      <Button
        control={api.getTriggerProps()}
        size={size}
        variant={variant}
        aria-label={label}
        {...passthrough(elementProps)}
      >
        {trigger}
      </Button>

      {/* A Card sets backdrop-filter, and a filter creates a stacking context that no z-index and
          no position:fixed escapes. Only leaving the subtree works. */}
      {portal(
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
      )}
    </>
  );
};
