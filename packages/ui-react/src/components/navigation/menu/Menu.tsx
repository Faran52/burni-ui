import {
  type Intent,
  passthrough,
  type PassthroughProps,
} from '@burni-ui/design';
import { type MenuOptions, useMenu } from '@hooks/useMenu.tsx';
import * as menu from '@zag-js/menu';

import {
  Button,
  type ButtonSize,
  type ButtonVariant,
} from '../../general/button/Button.tsx';

import type { Props as MachineProps } from '@zag-js/menu';
import type { FC, ReactNode } from 'react';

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

export interface MenuProps extends PassthroughProps, MenuOptions {
  // Content, not the button: the machine props have to land on the control.
  readonly trigger: ReactNode;
  readonly size?: ButtonSize | undefined;
  readonly variant?: ButtonVariant | undefined;
  // Required when the trigger has no text of its own.
  readonly label?: string | undefined;
  // Logical, so it flips in Arabic.
  readonly align?: 'start' | 'end' | undefined;
  readonly className?: string | undefined;
}

export const Menu: FC<MenuProps> = ({
  items,
  onSelect,
  onOpenChange,
  trigger,
  size = 'md',
  variant = 'subtle',
  label,
  align = 'start',
  className,
  // The element's id, which the machine would otherwise take for its own.
  id: elementId,
  ...rest
}) => {
  const [machineProps, elementProps] = menu.splitProps(rest);

  const { api, surface } = useMenu({
    ...machineProps,
    items,
    onSelect,
    onOpenChange,
  }, {
    ids: { trigger: elementId },
    positioning: {
      placement: align === 'end' ? 'bottom-end' : 'bottom-start',
      gutter: 6,
    },
    className,
  });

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
      {surface}
    </>
  );
};
