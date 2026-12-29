import {
  cx,
  part,
  passthrough,
  type PassthroughProps,
  prefersReducedMotion,
  reset,
  tableOfContentsStyles as styles,
} from '@burni-ui/design';
import { useMachine } from '@hooks/useMachine.ts';
import { machinePart } from '@utils/propsUtils.ts';
import { normalizeProps } from '@zag-js/react';
import * as toc from '@zag-js/toc';
import { omit } from 'es-toolkit';
import {
  type FC,
  type MouseEvent,
  useId,
} from 'react';

import { focusHeading, pushAddress } from './utils/headingUtils.ts';

import type { Props as MachineProps } from '@zag-js/toc';

export interface TableOfContentsItem {
  // The id of the heading.
  readonly value: string;
  readonly label: string;
  // The level of the heading: 2 for an h2. The shallowest one listed is not indented.
  readonly depth: number;
}

type Followed = Pick<MachineProps, 'rootMargin' | 'scrollEl'>;

export interface TableOfContentsProps extends PassthroughProps, Followed {
  // In the order they stand on the page.
  readonly items: readonly TableOfContentsItem[];
  // Drawn above the links, and names them.
  readonly label?: string | undefined;
  readonly className?: string | undefined;
}

const opensElsewhere = (event: MouseEvent): boolean => {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
};

export const TableOfContents: FC<TableOfContentsProps> = ({
  items,
  label = 'On this page',
  // Zag 1.49 defaults to a deep band, which marks the next heading while this section is being read.
  rootMargin = '0px 0px -75% 0px',
  scrollEl,
  className,
  // The element's id, which the machine would otherwise take for its own.
  id: elementId,
  ...rest
}) => {
  const id = useId();

  const service = useMachine(toc.machine, {
    id,
    ids: { root: elementId },
    rootMargin,
    scrollEl,
    items: [...items],
    multiple: false,
  });

  const api = toc.connect(service, normalizeProps);
  const depths = items
    .map((item) => {
      return item.depth;
    });
  const top = Math.min(...depths);

  const follow = (event: MouseEvent, value: string, href: string): void => {
    const heading = document.getElementById(value);

    if (heading === null || opensElsewhere(event)) {
      return;
    }

    event.preventDefault();
    api.scrollTo(value, { behavior: prefersReducedMotion() ? 'instant' : 'smooth' });
    focusHeading(heading);
    pushAddress(href);
  };

  const rootProps = machinePart(
    api.getRootProps(),
    cx('burni-table-of-contents', className),
    styles.root,
  );
  const titleProps = machinePart(api.getTitleProps(), 'burni-table-of-contents__title', styles.title);
  const listProps = machinePart(api.getListProps(), 'burni-table-of-contents__list', styles.list);
  const markProps = machinePart(api.getIndicatorProps(), 'burni-table-of-contents__mark', styles.mark);

  return (
    <nav
      aria-labelledby={api.getNavProps()['aria-labelledby']}
      {...passthrough(rest)}
      {...rootProps}
    >
      <p {...titleProps}>{label}</p>
      <div {...part('burni-table-of-contents__rail', styles.rail)}>
        <ul {...listProps}>
          {items
            .map((item) => {
              const { value } = item;
              const { active } = api.getItemState({ item });
              const href = `#${encodeURIComponent(value)}`;
              const inset = styles.level(item.depth - top);
              const itemProps = machinePart(api.getItemProps({ item }), 'burni-table-of-contents__item');
              // Zag 1.49 leaves the page to the browser, which jumps, and moves focus in neither case.
              const quietProps = omit(api.getLinkProps({ item }), ['onClick']);
              const linkProps = machinePart(
                quietProps,
                'burni-table-of-contents__link',
                reset.focusRing,
                styles.link,
                inset,
                active && styles.linkCurrent,
              );

              return (
                <li key={value} {...itemProps}>
                  <a
                    href={href}
                    {...linkProps}
                    onClick={(event) => {
                      follow(event, value, href);
                    }}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
        </ul>
        <div {...markProps} />
      </div>
    </nav>
  );
};
