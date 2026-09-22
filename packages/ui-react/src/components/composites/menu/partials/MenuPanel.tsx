import {
  cx,
  menuPanelPad as panelPad,
  menuStyles as styles,
  popperMarker,
  surface,
} from '@linteljs/ui';
import * as stylex from '@stylexjs/stylex';
import * as menu from '@zag-js/menu';
import { normalizeProps, useMachine } from '@zag-js/react';
import { useEffect, useId } from 'react';

import { portal } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';

import { Icon, Option } from '@internal';

import type { ReactNode, Ref } from 'react';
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
  // Held in the DOM while it leaves. The animation is on the positioner above it; this drops
  // the filter for the duration, because that fade makes the positioner a backdrop root.
  readonly mounted?: boolean | undefined;
  readonly exiting?: boolean | undefined;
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

interface Row {
  readonly item: MenuItem;
  readonly startsGroup: boolean;
  readonly needsRule: boolean;
}

type PropsOf<T extends MenuApi> = ReturnType<T['getItemProps']>;

/*
 * A panel renders submenus and a submenu renders a panel, so both halves live here: split across
 * two modules they import each other, and a cycle is a worse answer than one file.
 */

/*
 * Hoisted: a fresh object is a changed machine prop, and Zag rebuilds its open-state effects when
 * one changes, cancelling the frame the placement is deferred to.
 *
 * No placement and no gutter, because the machine replaces both for a submenu with its own
 * `{ placement: 'right-start' | 'left-start', gutter: 0 }`. It does not replace `offset`, and
 * `offset.mainAxis` wins over `gutter` in the popper, so that is where the clearance belongs.
 */
const SUBMENU_POSITIONING = {
  strategy: 'fixed',
  offset: { mainAxis: panelPad },
} as const;

/**
 * A submenu owns its own machine, which is why it is a component rather than another branch of the
 * panel: one `useMachine` per submenu instance keeps the hook order stable however the item list
 * changes, and React gives each instance its own.
 *
 * The two machines are linked both ways. The parent needs the child to know where to send focus
 * and when to stay open; the child needs the parent to send Escape and left-arrow back up.
 */
export const MenuBranch = ({
  parent,
  parentService,
  item,
  flat,
}: MenuBranchProps): ReactNode => {
  const id = useId();
  /*
   * No placement and no gutter. `setSubmenuPlacement` in the machine spreads its own
   * `{ placement: 'right-start' | 'left-start', gutter: 0 }` after whatever is passed here, so
   * stating them reads as configuration and is not.
   */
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

  /*
   * Linked off the services rather than the connected apis, because only the services are stable:
   * depending on an api relinks the pair on every render, and the child re-derives a placement it
   * is already using. `connect` is a pure mapping of a service, so deriving it here costs nothing.
   */
  useEffect(() => {
    menu.connect(parentService, normalizeProps).setChild(service);
    menu.connect(service, normalizeProps).setParent(parentService);
  }, [parentService, service]);

  const intoClassName = stylex.props(styles.into).className;
  const openClassName = stylex.props(styles.open).className;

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
      <Option
        as="div"
        label={item.label}
        icon={item.icon}
        tone={item.tone}
        disabled={item.disabled}
        className={api.open ? openClassName : undefined}
        trailing={<Icon name="chevronRight" size={12} className={cx('lnt-menu__into', intoClassName)} />}
        rowProps={parent.getTriggerItemProps(api)}
      />

      {portal(
        <div {...positioner} {...panelMotion} ref={setNode}>
          <MenuPanel
            api={api}
            service={service}
            items={item.items ?? []}
            flat={flat}
            mounted={mounted}
            exiting={exiting}
            className={cx('lnt-menu__sub')}
          />
        </div>,
      )}
    </>
  );
};

// Worked out before the render rather than during it: a group boundary is a property of the list,
// and tracking it in a variable the map mutates is a reassignment after render.
const toRows = (items: readonly MenuItem[]): readonly Row[] => {
  return items.map((item, index) => {
    return {
      item,
      startsGroup: item.group !== undefined && item.group !== items[index - 1]?.group,
      needsRule: index > 0,
    };
  });
};

/**
 * A checkbox row keeps the menu open and a radio row closes it.
 *
 * That asymmetry is why both roles exist in one menu: a filter list is read as a set, so ticking
 * one entry does not mean you are finished, while choosing an order is the end of the interaction
 * and leaving the menu up afterwards is one more thing to dismiss.
 */
const rowProps = (api: MenuApi, item: MenuItem): PropsOf<MenuApi> => {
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

export const MenuPanel = ({
  ref,
  api,
  service,
  items,
  flat,
  mounted = true,
  exiting = false,
  className,
}: MenuPanelProps): ReactNode => {
  const panelProps = stylex.props(
    surface.glass,
    flat && surface.flat,
    exiting && surface.leaving,
    styles.panel,
  );
  const groupLabelProps = stylex.props(styles.groupLabel);
  const separatorProps = stylex.props(styles.separator, flat && styles.separatorFlat);

  return (
    <ul
      ref={ref}
      {...api.getContentProps()}
      hidden={!mounted}
      {...panelProps}
      className={cx('lnt-menu', panelProps.className, className)}
    >
      {toRows(items).map(({
        item,
        startsGroup,
        needsRule,
      }) => {
        return (
          <li key={item.value} role="presentation">
            {startsGroup && (
              <>
                {needsRule && (
                  <div
                    {...separatorProps}
                    className={cx('lnt-menu__separator', separatorProps.className)}
                    role="separator"
                  />
                )}
                <div {...groupLabelProps} className={cx('lnt-menu__label', groupLabelProps.className)}>
                  {item.group}
                </div>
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
              : <MenuBranch parent={api} parentService={service} item={item} flat={flat} />}
          </li>
        );
      })}
    </ul>
  );
};
