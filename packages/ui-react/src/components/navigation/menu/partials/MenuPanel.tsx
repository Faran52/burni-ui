import {
  cx,
  groupBoundaries,
  menuPanelPad as panelPad,
  menuStyles as styles,
  part,
  popSurface,
  surface,
} from '@burni-ui/design';
import { useBend } from '@hooks/useBend.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { Icon, Option } from '@internal';
import { portal } from '@utils/portalUtils.tsx';
import { type Presence, usePresence } from '@utils/presenceUtils.ts';
import { machinePart, raisedPositioner } from '@utils/propsUtils.ts';
import * as menu from '@zag-js/menu';
import { mergeProps, normalizeProps } from '@zag-js/react';
import {
  type FC,
  Fragment,
  useEffect,
  useId,
  useMemo,
} from 'react';

import { useDirection } from '../../../layout/material/Material.tsx';
import { ScrollArea } from '../../../layout/scroll-area/ScrollArea.tsx';

import type {
  MenuApi,
  MenuItem,
  MenuService,
  MenuSettings,
} from '../Menu.tsx';

export interface MenuBranchProps {
  readonly parent: MenuApi;
  readonly parentService: MenuService;
  readonly item: MenuItem;
  readonly items: readonly MenuItem[];
  readonly settings: MenuSettings;
  readonly flat: boolean;
  readonly detailLine: boolean;
}

export interface MenuPanelProps {
  readonly ref: Presence['setNode'];
  readonly api: MenuApi;
  readonly service: MenuService;
  readonly items: readonly MenuItem[];
  readonly settings: MenuSettings;
  readonly flat: boolean;
  // Held in the DOM while it leaves; the fade above makes the positioner a backdrop root.
  readonly mounted: boolean;
  readonly exiting: boolean;
  readonly className?: string | undefined;
}

// No placement and no gutter: `setSubmenuPlacement` spreads its own after whatever is passed.
// Both halves live here: in two modules they would import each other.
const SUBMENU_POSITIONING = {
  strategy: 'fixed',
  offset: { mainAxis: panelPad },
} as const;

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

// A component, not a branch: one `useMachine` per submenu keeps the hook order stable.
export const MenuBranch: FC<MenuBranchProps> = ({
  parent,
  parentService,
  item,
  items,
  settings,
  flat,
  detailLine,
}) => {
  const id = useId();
  const rtl = useDirection() === 'rtl';
  const service = useMachine(menu.machine, {
    ...settings,
    id,
    positioning: SUBMENU_POSITIONING,
  });
  const api = menu.connect(service, normalizeProps);
  const {
    mounted,
    exiting,
    setNode,
  } = usePresence(api.open);

  // Off the services, not the apis: an api dep relinks the pair every render.
  useEffect(() => {
    menu.connect(parentService, normalizeProps).setChild(service);
    menu.connect(service, normalizeProps).setParent(parentService);
  }, [parentService, service]);

  const into = [styles.into, rtl && styles.intoRtl];

  // Zag's trigger row takes no `disabled`, so a row that has it is drawn as a plain one.
  const triggerProps = item.disabled === true
    ? rowProps(parent, item)
    : parent.getTriggerItemProps(api);

  const positioner = raisedPositioner(api.getPositionerProps());

  return (
    <>
      <Option
        label={item.label}
        detail={item.detail}
        detailLine={detailLine}
        icon={item.icon}
        hint={item.hint}
        intent={item.intent}
        disabled={item.disabled}
        style={api.open ? styles.open : undefined}
        trailing={(
          <Icon
            name="chevronRight"
            size={12}
            style={into}
            className="burni-menu__into"
          />
        )}
        rowProps={triggerProps}
      />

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
            className="burni-menu__sub"
          />
        </div>,
      )}
    </>
  );
};

export const MenuPanel: FC<MenuPanelProps> = ({
  ref,
  api,
  service,
  items,
  settings,
  flat,
  mounted,
  exiting,
  className,
}) => {
  const bend = useBend(ref);
  const rtl = useDirection() === 'rtl';
  const grouped = useMemo(() => {
    return groupBoundaries(items);
  }, [items]);

  const twoLine = useMemo(() => {
    return items
      .some((item) => {
        return item.detail !== undefined;
      });
  }, [items]);

  const rootProps = part(
    cx('burni-menu', className),
    ...popSurface(flat, exiting),
    rtl ? surface.cornerRtl : surface.corner,
    styles.panel,
  );
  const contentMergedProps = mergeProps(api.getContentProps(), { hidden: !mounted });

  return (
    <div
      ref={bend}
      {...rootProps}
      hidden={!mounted}
    >
      <ScrollArea
        maxHeight="min(24rem, var(--available-height, 24rem))"
        viewportProps={machinePart(
          // Zag hides its content the moment it closes; the rows stay while the panel leaves.
          contentMergedProps,
          'burni-menu__scroller',
          styles.scroller,
          surface.scrollEdges,
        )}
      >
        {grouped
          .map(({
            item,
            group,
            startsGroup,
          }, index) => {
            return (
              <Fragment key={item.value}>
                {startsGroup && (
                  <>
                    {index > 0 && (
                      <div
                        {...part('burni-menu__separator', styles.separator, flat && styles.separatorFlat)}
                        role="separator"
                      />
                    )}
                    <div {...part('burni-menu__label', styles.groupLabel)}>
                      <span {...part('burni-menu__label-text', styles.groupText)}>{group}</span>
                    </div>
                  </>
                )}
                {item.items === undefined
                  ? (
                      <Option
                        label={item.label}
                        detail={item.detail}
                        detailLine={twoLine}
                        icon={item.icon}
                        hint={item.hint}
                        intent={item.intent}
                        disabled={item.disabled}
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
                        items={item.items}
                        settings={settings}
                        flat={flat}
                        detailLine={twoLine}
                      />
                    )}
              </Fragment>
            );
          })}
      </ScrollArea>
    </div>
  );
};
