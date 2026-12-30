import {
  cx,
  navigationMenuStyles as styles,
  part,
  passthrough,
  type PassthroughProps,
  popSurface,
  reset,
} from '@burni-ui/design';
import { useBend } from '@hooks/useBend.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { Icon } from '@internal';
import { usePresence } from '@utils/presenceUtils.ts';
import { machinePart } from '@utils/propsUtils.ts';
import * as navigationMenu from '@zag-js/navigation-menu';
import { normalizeProps } from '@zag-js/react';
import { noop, omit } from 'es-toolkit';
import {
  type FC,
  useId,
  useState,
} from 'react';

import { useMaterialTier } from '../../layout/material/Material.tsx';

import { NavigationPanel } from './partials/NavigationPanel.tsx';

import type { Props as MachineProps } from '@zag-js/navigation-menu';

export type NavigationMenuApi = navigationMenu.Api;

export interface NavigationMenuLink {
  readonly label: string;
  readonly href: string;
  readonly detail?: string | undefined;
  // The page the reader is on.
  readonly current?: boolean | undefined;
}

export interface NavigationMenuPage {
  readonly value: string;
  readonly label: string;
  readonly href: string;
  readonly current?: boolean | undefined;
}

export interface NavigationMenuGroup {
  readonly value: string;
  readonly label: string;
  // A trigger that opens these, and is marked while one of them is the current page.
  readonly links: readonly NavigationMenuLink[];
}

export type NavigationMenuItem = NavigationMenuPage | NavigationMenuGroup;

type Reshaped
  = | 'id'
    | 'dir'
    | 'ids'
    | 'orientation'
    | 'translations'
    | 'onValueChange';

export interface NavigationMenuProps extends PassthroughProps, Omit<MachineProps, Reshaped> {
  readonly items: readonly NavigationMenuItem[];
  // Tells this navigation from any other on the page.
  readonly label?: string | undefined;
  // The value of the open panel, or an empty string.
  readonly onValueChange?: ((value: string) => void)
    | undefined;
  readonly className?: string | undefined;
}

// The machine places a panel by physical edges.
const ALIGN = {
  ltr: 'start',
  rtl: 'end',
} as const;

const isGroup = (item: NavigationMenuItem): item is NavigationMenuGroup => {
  return 'links' in item;
};

export const NavigationMenu: FC<NavigationMenuProps> = ({
  items,
  label = 'Main',
  onValueChange,
  openDelay = 200,
  closeDelay = 300,
  className,
  // The element's id, which the machine would otherwise take for its own.
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const flat = useMaterialTier() === 'flat';
  const [machineProps, elementProps] = navigationMenu.splitProps(rest);

  const service = useMachine(navigationMenu.machine, {
    ...omit(machineProps, ['dir', 'orientation']),
    id,
    ids: { root: elementId },
    openDelay,
    closeDelay,
    translations: { rootLabel: label },
    onValueChange: (details) => {
      onValueChange?.(details.value);
    },
  });

  const api = navigationMenu.connect(service, normalizeProps);
  const {
    mounted,
    exiting,
    setNode,
  } = usePresence(api.open);
  const bend = useBend(setNode);

  // The machine forgets the panel as it closes, and it still has to be drawn while it leaves.
  const [shown, setShown] = useState(api.value);

  if (api.open && api.value !== shown) {
    setShown(api.value);
  }

  const groups = items.filter(isGroup);
  const align = ALIGN[service.prop('dir')];

  const rootProps = machinePart(
    api.getRootProps(),
    cx('burni-navigation-menu', className),
    styles.root,
  );
  const listProps = machinePart(api.getListProps(), 'burni-navigation-menu__list', styles.list);
  const viewportProps = machinePart(
    api.getViewportProps({ align }),
    'burni-navigation-menu__viewport',
    ...popSurface(flat, exiting),
    styles.viewport,
    !exiting && styles.arriving,
  );

  return (
    <nav {...passthrough(elementProps)} {...rootProps}>
      <ul {...listProps}>
        {items
          .map((item) => {
            const { value } = item;
            const itemProps = machinePart(api.getItemProps({ value }), 'burni-navigation-menu__item');

            if (!isGroup(item)) {
              const linkProps = machinePart(
                api.getLinkProps({
                  value,
                  current: item.current,
                  // Zag 1.49 listens with this even when it is missing, and happy-dom throws on that.
                  onSelect: noop,
                }),
                'burni-navigation-menu__entry',
                reset.focusRing,
                styles.entry,
                item.current === true && styles.entryCurrent,
              );

              return (
                <li key={value} {...itemProps}>
                  <a href={item.href} {...linkProps}>{item.label}</a>
                </li>
              );
            }

            const current = item.links
              .some((link) => {
                return link.current === true;
              });
            const triggerProps = machinePart(
              api.getTriggerProps({ value }),
              'burni-navigation-menu__entry',
              reset.bareButton,
              reset.focusRing,
              styles.entry,
              current && styles.entryCurrent,
            );

            const chevronProps = part(
              'burni-navigation-menu__chevron',
              styles.chevron,
              api.value === value && styles.chevronOpen,
            );

            // Zag 1.49 hides this from a reader though it takes focus, to pass it on to the panel.
            const proxyProps = omit(api.getTriggerProxyProps({ value }), ['aria-hidden']);

            return (
              <li key={value} {...itemProps}>
                <button type="button" {...triggerProps}>
                  {item.label}
                  <span {...chevronProps}>
                    <Icon name="chevronDown" size={12} />
                  </span>
                </button>
                <span {...proxyProps} />
                <span {...api.getViewportProxyProps({ value })} />
              </li>
            );
          })}
      </ul>

      <div
        ref={bend}
        {...viewportProps}
        hidden={!mounted}
      >
        {groups
          .map((group) => {
            return (
              <NavigationPanel
                key={group.value}
                api={api}
                group={group}
                shown={group.value === shown}
              />
            );
          })}
      </div>
    </nav>
  );
};
