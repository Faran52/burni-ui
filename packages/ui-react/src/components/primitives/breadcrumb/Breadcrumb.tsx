import {
  breadcrumbStyles as styles,
  cx,
  part,
  passthrough,
  reset,
} from '@linteljs/ui';

import { Icon } from '@internal';

import type { PassthroughProps } from '@linteljs/ui';
import type { FC, ReactNode } from 'react';

export interface Crumb {
  readonly label: string;
  readonly href?: string | undefined;
  readonly onClick?: (() => void)
    | undefined;
}

export interface BreadcrumbProps extends PassthroughProps {
  // In order, root first. The last one is where you are, so it is never a link.
  readonly items: readonly Crumb[];
  readonly label?: string | undefined;
  readonly separator?: ReactNode | undefined;
  readonly className?: string | undefined;
}

export const Breadcrumb: FC<BreadcrumbProps> = ({
  items,
  label = 'Breadcrumb',
  separator,
  className,
  ...rest
}) => {
  return (
    <nav
      aria-label={label}
      {...passthrough(rest)}
      {...part(cx('lnt-breadcrumb', className))}
    >
      <ol {...part('lnt-breadcrumb__list', styles.list)}>
        {items.map((item, index) => {
          const last = index === items.length - 1;

          return (
            <li
              key={`${item.href ?? ''}${item.label}`}
              {...part('lnt-breadcrumb__crumb', styles.crumb)}
            >
              {last && (
                <span
                  aria-current="page"
                  {...part('lnt-breadcrumb__here', styles.current, styles.truncate)}
                >
                  {item.label}
                </span>
              )}
              {!last && item.href !== undefined && (
                <a
                  href={item.href}
                  onClick={item.onClick}
                  {...part('lnt-breadcrumb__link', reset.focusRing, styles.link, styles.truncate)}
                >
                  {item.label}
                </a>
              )}
              {!last && item.href === undefined && (
                <button
                  type="button"
                  onClick={item.onClick}
                  {...part(
                    'lnt-breadcrumb__link',
                    reset.bareButton,
                    reset.focusRing,
                    styles.link,
                    styles.truncate,
                  )}
                >
                  {item.label}
                </button>
              )}
              {!last && (
                <span
                  aria-hidden="true"
                  {...part('lnt-breadcrumb__separator', styles.separator)}
                >
                  {separator ?? <Icon name="chevronRight" size={11} />}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
