import {
  cx,
  dataAttr,
  part,
  passthrough,
  type PassthroughProps,
  sidebarStyles as styles,
} from '@burni-ui/design';
import {
  type FC,
  type ReactNode,
  useId,
} from 'react';

import { SectionHeader } from '../../layout/section-header/SectionHeader.tsx';

import { SidebarEntry } from './partials/SidebarEntry.tsx';

export interface SidebarLink {
  readonly label: string;
  readonly href: string;
  // All that is left of the link in a collapsed sidebar, where its first letter stands in for none.
  readonly icon?: ReactNode;
  // The page the reader is on.
  readonly current?: boolean | undefined;
}

export interface SidebarGroup {
  readonly value: string;
  readonly heading?: string | undefined;
  readonly links: readonly SidebarLink[];
}

export interface SidebarProps extends PassthroughProps {
  readonly groups: readonly SidebarGroup[];
  // Tells this navigation from any other on the page.
  readonly label?: string | undefined;
  readonly header?: ReactNode;
  readonly footer?: ReactNode;
  // Icons only, each named by a tooltip.
  readonly collapsed?: boolean | undefined;
  readonly className?: string | undefined;
}

export const Sidebar: FC<SidebarProps> = ({
  groups,
  label = 'Main',
  header,
  footer,
  collapsed = false,
  className,
  ...rest
}) => {
  const id = useId();
  // Of the whole sidebar, so that every label in it starts on one line.
  const marked = groups
    .some(({ links }) => {
      return links
        .some(({ icon }) => {
          return icon !== undefined;
        });
    });

  const rootProps = part(
    cx('burni-sidebar', className),
    styles.root,
    collapsed && styles.rootCollapsed,
  );

  return (
    <nav
      aria-label={label}
      data-collapsed={dataAttr(collapsed)}
      {...passthrough(rest)}
      {...rootProps}
    >
      {header !== undefined && (
        <div {...part('burni-sidebar__header', styles.edge)}>{header}</div>
      )}

      <div {...part('burni-sidebar__body', styles.body)}>
        {groups
          .map(({
            value,
            heading,
            links,
          }) => {
            const headingId = `${id}-${value}`;
            const headed = heading !== undefined;

            return (
              <div
                key={value}
                {...part(
                  'burni-sidebar__group',
                  styles.group,
                  headed && styles.rule,
                  collapsed && styles.ruleShown,
                )}
              >
                {headed && (
                  <div {...part('burni-sidebar__heading', styles.heading, collapsed && styles.faded)}>
                    <SectionHeader
                      id={headingId}
                      label={heading}
                    />
                  </div>
                )}
                <ul
                  aria-labelledby={headed ? headingId : undefined}
                  {...part('burni-sidebar__list', styles.list)}
                >
                  {links
                    .map((link) => {
                      return (
                        <li key={link.href}>
                          <SidebarEntry
                            link={link}
                            marked={marked}
                            collapsed={collapsed}
                          />
                        </li>
                      );
                    })}
                </ul>
              </div>
            );
          })}
      </div>

      {footer !== undefined && (
        <div {...part('burni-sidebar__footer', styles.edge)}>{footer}</div>
      )}
    </nav>
  );
};
