import {
  passthrough,
  popperMarker,
  surface,
} from '@linteljs/ui';
import * as stylex from '@stylexjs/stylex';
import * as menu from '@zag-js/menu';
import { normalizeProps, useMachine } from '@zag-js/react';
import { useId } from 'react';

import { portal } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';

import { Button, useMaterialTier } from '@primitives';

import { MenuPanel } from './partials/MenuPanel.tsx';

import type { OptionTone } from '@internal';
import type { PassthroughProps } from '@linteljs/ui';
import type { ButtonSize, ButtonVariant } from '@primitives';
import type { ReactNode } from 'react';

export type MenuApi = menu.Api;

export type MenuService = menu.Service;

export interface MenuItem {
  readonly value: string;
  readonly label: string;
  readonly icon?: ReactNode | undefined;
  // A keyboard shortcut, printed in mono. The menu never binds it: the app already did.
  readonly hint?: string | undefined;
  readonly tone?: OptionTone | undefined;
  readonly disabled?: boolean | undefined;
  // Starts a new group. The label prints above the first item that carries it.
  readonly group?: string | undefined;
  /**
   * Pass it and the row is a state rather than a command. Exclusive makes it a radio, which closes
   * the menu on choosing; a plain checkbox leaves it open, because a filter list is read as a set
   * and ticking one entry does not mean you are finished.
   */
  readonly checked?: boolean | undefined;
  readonly exclusive?: boolean | undefined;
  // A submenu. The row becomes its trigger and stays lit while the child is showing.
  readonly items?: readonly MenuItem[] | undefined;
}

export interface MenuProps extends PassthroughProps {
  readonly items: readonly MenuItem[];
  readonly onSelect: (value: string) => void;
  // The content of the button that opens it, not the button: the machine props have to land on
  // the control, so the menu renders it.
  readonly trigger: ReactNode;
  readonly size?: ButtonSize | undefined;
  readonly variant?: ButtonVariant | undefined;
  // Required when the trigger has no text of its own.
  readonly label?: string | undefined;
  // Logical, so it flips in Arabic.
  readonly align?: 'start' | 'end' | undefined;
  readonly className?: string | undefined;
}

export const Menu = ({
  items,
  onSelect,
  trigger,
  size = 'md',
  variant = 'subtle',
  label,
  align = 'start',
  className,
  ...rest
}: MenuProps): ReactNode => {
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
  // The machine writes `hidden` the instant it closes, which removes the panel before
  // an exit could run.
  const {
    mounted,
    exiting,
    setNode,
  } = usePresence(api.open);
  /*
   * On the positioner, not on the panel. An element carrying `backdrop-filter` re-snapshots what
   * is behind it every frame it moves, and the first frames of a scale land before the snapshot
   * does, so the glass shows as a flat tint and then resolves. Presence tracks this element for
   * the same reason: it is the one the animation is on, and `animationend` is what it waits for.
   */
  const panelMotion = stylex.props(
    popperMarker,
    exiting ? surface.popGone : surface.pop,
  );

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
        <div {...positioner} {...panelMotion} ref={setNode}>
          <MenuPanel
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
