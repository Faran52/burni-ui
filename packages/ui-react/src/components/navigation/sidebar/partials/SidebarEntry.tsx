import {
  part,
  reset,
  sidebarStyles as styles,
} from '@burni-ui/design';
import { useTooltip } from '@hooks/useTooltip.tsx';
import { machinePart } from '@utils/propsUtils.ts';

import { useDirection } from '../../../layout/material/Material.tsx';

import type { FC } from 'react';
import type { SidebarLink } from '../Sidebar.tsx';

export interface SidebarEntryProps {
  readonly link: SidebarLink;
  readonly marked: boolean;
  readonly collapsed: boolean;
}

const initialOf = (label: string): string => {
  return Array.from(label)
    .slice(0, 1)
    .join('')
    .toLocaleUpperCase();
};

// The machine places by physical sides, and the page is on the far side of the sidebar.
const PAGE_SIDE = {
  ltr: 'right',
  rtl: 'left',
} as const;

export const SidebarEntry: FC<SidebarEntryProps> = ({
  link,
  marked,
  collapsed,
}) => {
  const {
    label,
    href,
    icon,
    current = false,
  } = link;

  const { control, surface } = useTooltip({
    content: label,
    placement: PAGE_SIDE[useDirection()],
    disabled: !collapsed,
  });

  const linkProps = machinePart(
    control,
    'burni-sidebar__link',
    reset.focusRing,
    styles.link,
    current && styles.linkCurrent,
  );

  const labelProps = part(
    'burni-sidebar__label',
    styles.label,
    collapsed && styles.faded,
    collapsed && styles.labelFaded,
  );

  const bare = icon === undefined;
  const iconProps = part(
    'burni-sidebar__icon',
    styles.icon,
    bare && styles.initial,
    bare && !collapsed && styles.faded,
    !marked && styles.iconOver,
  );

  return (
    <>
      <a
        href={href}
        aria-current={current ? 'page' : undefined}
        {...linkProps}
      >
        <span aria-hidden="true" {...iconProps}>{icon ?? initialOf(label)}</span>
        <span {...labelProps}>{label}</span>
      </a>
      {collapsed && surface}
    </>
  );
};
