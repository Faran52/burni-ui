import {
  cx,
  menuStyles as styles,
  surface,
} from '@linteljs/ui';
import * as stylex from '@stylexjs/stylex';
import * as menu from '@zag-js/menu';
import { normalizeProps, useMachine } from '@zag-js/react';
import { useEffect, useId } from 'react';

import { portal } from '@utils/portalUtils.tsx';

import { Icon, Option } from '@internal';

import type { ReactNode, RefObject } from 'react';
import type {
  MenuApi,
  MenuItem,
  MenuService,
} from '../Menu.tsx';

/*
 * A panel renders submenus and a submenu renders a panel, so both halves live here: split across
 * two modules they import each other, and a cycle is a worse answer than one file.
 */

export interface MenuBranchProps {
  readonly parent: MenuApi;
  readonly parentService: MenuService;
  readonly item: MenuItem;
  readonly flat: boolean;
}

export interface MenuPanelProps {
  readonly ref?: RefObject<HTMLUListElement | null> | undefined;
  readonly api: MenuApi;
  readonly service: MenuService;
  readonly items: readonly MenuItem[];
  readonly flat: boolean;
  readonly className?: string | undefined;
}

interface Row {
  readonly item: MenuItem;
  readonly startsGroup: boolean;
  readonly needsRule: boolean;
}

type PropsOf<T extends MenuApi> = ReturnType<T['getItemProps']>;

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
  const service = useMachine(menu.machine, {
    id,
    positioning: {
      placement: 'right-start',
      gutter: 10,
    },
  });
  const api = menu.connect(service, normalizeProps);

  useEffect(() => {
    parent.setChild(service);
    api.setParent(parentService);
  }, [api, parent, parentService, service]);

  const intoClassName = stylex.props(styles.into).className;
  const openClassName = stylex.props(styles.open).className;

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
        <div {...api.getPositionerProps()}>
          <MenuPanel
            api={api}
            service={service}
            items={item.items ?? []}
            flat={flat}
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
  className,
}: MenuPanelProps): ReactNode => {
  const panelProps = stylex.props(surface.glass, flat && surface.flat, styles.panel);
  const groupLabelProps = stylex.props(styles.groupLabel);
  const separatorProps = stylex.props(styles.separator, flat && styles.separatorFlat);

  return (
    <ul
      ref={ref}
      {...api.getContentProps()}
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
