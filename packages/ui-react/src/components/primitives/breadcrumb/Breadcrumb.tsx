import {
  breadcrumbStyles as styles,
  cx,
  part,
  passthrough,
  type PassthroughProps,
  reset,
} from '@burni-ui/design';
import { useTurn } from '@hooks/useTurn.ts';
import { Icon } from '@internal';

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
  readonly separator?: ReactNode;
  readonly className?: string | undefined;
}

export const Breadcrumb: FC<BreadcrumbProps> = ({
  items,
  label = 'Breadcrumb',
  separator,
  className,
  ...rest
}) => {
  // Down the path or back up it.
  const turned = useTurn(items.length);
  const rootProps = part(cx('burni-breadcrumb', className));

  return (
    <nav
      aria-label={label}
      {...passthrough(rest)}
      {...rootProps}
    >
      <ol {...part('burni-breadcrumb__list', styles.list)}>
        {items
          .map((item, index) => {
            const last = index === items.length - 1;
            const { href, onClick } = item;
            // By place, not by name: a path can pass through the same name twice.
            const key = `crumb-${String(index)}`;

            return (
              <li
                key={key}
                {...part('burni-breadcrumb__crumb', styles.crumb)}
              >
                {last && (
                  <span
                    aria-current="page"
                    {...part('burni-breadcrumb__here', styles.current, styles.truncate, turned)}
                  >
                    {item.label}
                  </span>
                )}
                {!last && href !== undefined && (
                  <a
                    href={href}
                    onClick={onClick}
                    {...part('burni-breadcrumb__link', reset.focusRing, styles.link, styles.truncate)}
                  >
                    {item.label}
                  </a>
                )}
                {!last && href === undefined && onClick === undefined && (
                  <span {...part('burni-breadcrumb__step', styles.still, styles.truncate)}>{item.label}</span>
                )}
                {!last && href === undefined && onClick !== undefined && (
                  <button
                    type="button"
                    onClick={onClick}
                    {...part(
                      'burni-breadcrumb__link',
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
                    {...part('burni-breadcrumb__separator', styles.separator)}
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
