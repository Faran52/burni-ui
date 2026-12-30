import {
  bottomNavigationStyles as styles,
  cx,
  markTravel,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  surface,
} from '@burni-ui/design';
import { useBend } from '@hooks/useBend.ts';
import { useTravel } from '@hooks/useTravel.ts';

import { useMaterialTier } from '../../layout/material/Material.tsx';

import type { FC, ReactNode } from 'react';

export interface BottomNavigationItem {
  readonly label: string;
  readonly href: string;
  readonly icon: ReactNode;
}

export interface BottomNavigationProps extends PassthroughProps {
  readonly items: readonly BottomNavigationItem[];
  // The href of the page you are on.
  readonly current?: string | undefined;
  readonly label?: string | undefined;
  readonly className?: string | undefined;
}

export const BottomNavigation: FC<BottomNavigationProps> = ({
  items,
  current,
  label = 'Main',
  className,
  ...rest
}) => {
  const bend = useBend();
  const flat = useMaterialTier() === 'flat';
  const markRef = useTravel();
  const rootProps = part(
    cx('burni-bottom-navigation', className),
    surface.glass,
    flat && surface.flat,
    styles.root,
  );

  return (
    <nav
      ref={bend}
      aria-label={label}
      {...passthrough(rest)}
      {...rootProps}
    >
      <ul {...part('burni-bottom-navigation__list', styles.list)}>
        {items
          .map((item) => {
            const here = item.href === current;
            const linkProps = part(
              'burni-bottom-navigation__link',
              reset.focusRing,
              markTravel.item,
              styles.link,
              here && styles.linkCurrent,
            );

            return (
              <li key={item.href} {...part('burni-bottom-navigation__item', styles.item)}>
                <a
                  href={item.href}
                  aria-current={here ? 'page' : undefined}
                  {...linkProps}
                >
                  {here && <span ref={markRef} {...part('burni-bottom-navigation__mark', markTravel.mark)} />}
                  <span aria-hidden="true" {...part('burni-bottom-navigation__icon', styles.icon)}>
                    {item.icon}
                  </span>
                  <span {...part('burni-bottom-navigation__label', styles.label)}>{item.label}</span>
                </a>
              </li>
            );
          })}
      </ul>
    </nav>
  );
};
