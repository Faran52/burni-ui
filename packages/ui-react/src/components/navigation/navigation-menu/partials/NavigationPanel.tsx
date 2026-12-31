import {
  navigationMenuStyles as styles,
  part,
  reset,
} from '@burni-ui/design';
import { machinePart } from '@utils/propsUtils.ts';
import { mergeProps } from '@zag-js/react';
import { noop, pick } from 'es-toolkit';
import {
  type FC,
  useLayoutEffect,
  useRef,
} from 'react';

import { useDirection } from '../../../layout/material/Material.tsx';

import type { NavigationMenuApi, NavigationMenuGroup } from '../NavigationMenu.tsx';

export interface NavigationPanelProps {
  readonly api: NavigationMenuApi;
  readonly group: NavigationMenuGroup;
  readonly shown: boolean;
}

export const NavigationPanel: FC<NavigationPanelProps> = ({
  api,
  group,
  shown,
}) => {
  const { value, links } = group;
  const rtl = useDirection() === 'rtl';

  // Zag 1.50 moves by up and down only from the item, and a panel in the viewport is outside it.
  const itemKeys = pick(api.getItemProps({ value }), ['onKeyDown']);
  const panelProps = mergeProps(api.getContentProps({ value }), itemKeys);
  const contentProps = machinePart(
    panelProps,
    'burni-navigation-menu__panel',
    styles.content,
    rtl && styles.contentRtl,
  );

  const panelRef = useRef<HTMLUListElement>(null);
  const open = api.value === value;
  const { triggerId } = api.getItemState({ value });

  // Zag 1.50 hands focus back on Escape and a link alone, and a hidden panel drops it on the page.
  useLayoutEffect(() => {
    const node = panelRef.current;

    if (!open && node?.contains(node.ownerDocument.activeElement) === true) {
      node.ownerDocument
        .getElementById(triggerId)
        ?.focus();
    }
  }, [open, triggerId]);

  return (
    <ul
      ref={panelRef}
      {...contentProps}
      hidden={!shown}
    >
      {links
        .map((link) => {
          const machineLink = api.getLinkProps({
            value,
            current: link.current,
            onSelect: noop,
          });
          const linkProps = machinePart(
            machineLink,
            'burni-navigation-menu__link',
            reset.focusRing,
            styles.link,
            link.current === true && styles.linkCurrent,
          );

          return (
            <li key={link.href}>
              <a href={link.href} {...linkProps}>
                {link.label}
                {link.detail !== undefined && (
                  <span {...part('burni-navigation-menu__detail', styles.detail)}>{link.detail}</span>
                )}
              </a>
            </li>
          );
        })}
    </ul>
  );
};
