import { passthrough } from '@linteljs/design';
import * as menu from '@zag-js/menu';
import { normalizeProps } from '@zag-js/react';
import { useId } from 'react';

import { portal } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';

import { useMachine } from '@hooks/useMachine.ts';
import { Button, useMaterialTier } from '@primitives';

import { MenuPanel } from './partials/MenuPanel.tsx';

import type { Intent, PassthroughProps } from '@linteljs/design';
import type { ButtonSize, ButtonVariant } from '@primitives';
import type { FC, ReactNode } from 'react';

export type MenuApi = menu.Api;

export type MenuService = menu.Service;

export interface MenuItem {
  readonly value: string;
  readonly label: string;
  readonly detail?: string | undefined;
  readonly icon?: ReactNode | undefined;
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

export interface MenuProps extends PassthroughProps {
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
  ...rest
}) => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';

  const service = useMachine(menu.machine, {
    id,
    positioning: {
      placement: align === 'end' ? 'bottom-end' : 'bottom-start',
      gutter: 6,
      strategy: 'fixed',
    },
    onSelect: (details) => {
      onSelect(details.value);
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
        {...passthrough(rest)}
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
