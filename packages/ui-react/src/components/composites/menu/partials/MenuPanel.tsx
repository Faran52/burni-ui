import {
  cx,
  menuPanelPad as panelPad,
  menuStyles as styles,
  part,
  popSurface,
} from '@linteljs/ui';
import * as menu from '@zag-js/menu';
import { normalizeProps, useMachine } from '@zag-js/react';
import { useEffect, useId } from 'react';

import { groupBoundaries } from '@utils/listUtils.tsx';
import { portal } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';

import { Icon, Option } from '@internal';

import type { FC, Ref } from 'react';
import type {
  MenuApi,
  MenuItem,
  MenuService,
} from '../Menu.tsx';

export interface MenuBranchProps {
  readonly parent: MenuApi;
  readonly parentService: MenuService;
  readonly item: MenuItem;
  readonly flat: boolean;
}

export interface MenuPanelProps {
  // A callback ref, because presence hands the node over rather than holding a box for it.
  readonly ref?: Ref<HTMLUListElement> | undefined;
  readonly api: MenuApi;
  readonly service: MenuService;
  readonly items: readonly MenuItem[];
  readonly flat: boolean;
  // Held in the DOM while it leaves. The animation is on the positioner above it; this drops
  // the filter for the duration, because that fade makes the positioner a backdrop root.
  readonly mounted?: boolean | undefined;
  readonly exiting?: boolean | undefined;
  readonly className?: string | undefined;
}

/**
 * No placement and no gutter: `setSubmenuPlacement` spreads its own `{ placement: 'right-start' |
 * 'left-start', gutter: 0 }` after whatever is passed here, so stating either reads as
 * configuration and is not.
 */
// Both halves live here: in two modules they would import each other.
const SUBMENU_POSITIONING = {
  strategy: 'fixed',
  offset: { mainAxis: panelPad },
} as const;

/**
 * A submenu owns its own machine, which is why it is a component rather than another branch of the
 * panel: one `useMachine` per submenu instance keeps the hook order stable however the item list
 * changes, and React gives each instance its own.
 */
export const MenuBranch: FC<MenuBranchProps> = ({
  parent,
  parentService,
  item,
  flat,
}) => {
  const id = useId();
  const service = useMachine(menu.machine, {
    id,
    positioning: SUBMENU_POSITIONING,
  });
  const api = menu.connect(service, normalizeProps);
  const {
    mounted,
    exiting,
    setNode,
  } = usePresence(api.open);

  /**
   * Linked off the services rather than the connected apis, because only the services are stable:
   * depending on an api relinks the pair on every render, and the child re-derives a placement it
   * is already using.
   */
  useEffect(() => {
    menu.connect(parentService, normalizeProps).setChild(service);
    menu.connect(service, normalizeProps).setParent(parentService);
  }, [parentService, service]);

  return (
    <>
      <Option
        as="div"
        label={item.label}
        icon={item.icon}
        tone={item.tone}
        disabled={item.disabled}
        style={api.open ? styles.open : undefined}
        trailing={(
          <Icon
            name="chevronRight"
            size={12}
            style={styles.into}
            className="lnt-menu__into"
          />
        )}
        rowProps={parent.getTriggerItemProps(api)}
      />

      {portal(
        <div {...api.getPositionerProps()}>
          <MenuPanel
            ref={setNode}
            api={api}
            service={service}
            items={item.items ?? []}
            flat={flat}
            mounted={mounted}
            exiting={exiting}
            className="lnt-menu__sub"
          />
        </div>,
      )}
    </>
  );
};

// A checkbox row keeps the menu open and a radio row closes it.
const rowProps = (api: MenuApi, item: MenuItem): ReturnType<MenuApi['getItemProps']> => {
  if (item.checked === undefined) {
    return api.getItemProps({
      value: item.value,
      disabled: item.disabled,
    });
  }

  const radio = item.exclusive === true;

  return api.getOptionItemProps({
    type: radio ? 'radio' : 'checkbox',
    value: item.value,
    checked: item.checked,
    disabled: item.disabled,
    closeOnSelect: radio,
  });
};

export const MenuPanel: FC<MenuPanelProps> = ({
  ref,
  api,
  service,
  items,
  flat,
  mounted = true,
  exiting = false,
  className,
}) => {
  return (
    <ul
      ref={ref}
      {...api.getContentProps()}
      hidden={!mounted}
      {...part(cx('lnt-menu', className), ...popSurface(flat, exiting), styles.panel)}
    >
      {groupBoundaries(items).map(({
        item,
        group,
        startsGroup,
      }, index) => {
        return (
          <li key={item.value} role="presentation">
            {startsGroup && (
              <>
                {index > 0 && (
                  <div
                    {...part('lnt-menu__separator', styles.separator, flat && styles.separatorFlat)}
                    role="separator"
                  />
                )}
                <div {...part('lnt-menu__label', styles.groupLabel)}>{group}</div>
              </>
            )}
            {item.items === undefined
              ? (
                  <Option
                    as="div"
                    label={item.label}
                    icon={item.icon}
                    hint={item.hint}
                    tone={item.tone}
                    disabled={item.disabled}
                    selectable={item.checked !== undefined}
                    rowProps={rowProps(api, item)}
                    indicatorProps={item.checked === undefined
                      ? undefined
                      : api.getItemIndicatorProps({
                          value: item.value,
                          checked: item.checked,
                        })}
                  />
                )
              : (
                  <MenuBranch
                    parent={api}
                    parentService={service}
                    item={item}
                    flat={flat}
                  />
                )}
          </li>
        );
      })}
    </ul>
  );
};
