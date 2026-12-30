import { Input, ScrollArea } from '@burni-ui/react';
import {
  useEffect,
  useRef,
  useState,
} from 'react';

import { guides } from '../guides.ts';
import { linkTo } from '../utils/routeUtils.ts';
import { matches, searchCategories } from '../utils/searchUtils.ts';

interface SideNavProps {
  // The address of the page that is open.
  readonly current: string;
  readonly onFollow?: (() => void)
    | undefined;
}

const START = [
  ...guides
    .map((guide) => {
      const link = {
        title: guide.title,
        href: linkTo('guides', guide.slug),
      };

      return link;
    }),
  {
    title: 'All components',
    href: linkTo('components'),
  },
];

const MARGIN = 24;

const keepInView = (view: HTMLElement): void => {
  const row = view.querySelector('[aria-current]');

  if (row === null) {
    return;
  }

  const seen = view.getBoundingClientRect();
  const { top, bottom } = row.getBoundingClientRect();

  if (top < seen.top + MARGIN || bottom > seen.bottom - MARGIN) {
    view.scrollTop += (top + bottom - seen.top - seen.bottom) / 2;
  }
};

export const SideNav = ({ current, onFollow }: SideNavProps) => {
  const [query, setQuery] = useState('');
  const viewRef = useRef<HTMLDivElement>(null);
  const start = START
    .filter((link) => {
      return matches(query, link.title);
    });

  const groups = [
    {
      title: 'Start here',
      links: start,
    },
    ...searchCategories(query)
      .map((category) => {
        const group = {
          title: category.title,
          links: category.entries
            .map((entry) => {
              const link = {
                title: entry.title,
                href: linkTo('components', entry.slug),
              };

              return link;
            }),
        };

        return group;
      }),
  ]
    .filter((group) => {
      return group.links.length > 0;
    });

  const clear = () => {
    setQuery('');
  };

  useEffect(() => {
    // Told at once, and again when a drawer that was closed gives the list its height.
    const observer = new ResizeObserver(([entry]) => {
      if (entry?.target instanceof HTMLElement) {
        keepInView(entry.target);
      }
    });

    if (viewRef.current !== null) {
      observer.observe(viewRef.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [current]);

  return (
    <nav className="side" aria-label="Documentation">
      <div className="side-search">
        <Input
          label="Search the documentation"
          hideLabel
          placeholder="Search"
          value={query}
          onValueChange={setQuery}
          onClear={clear}
        />
      </div>
      <div className="side-list">
        <ScrollArea label="Documentation pages" viewportRef={viewRef}>
          {groups.length === 0 && <p className="side-empty">Nothing matches.</p>}
          {groups
            .map((group) => {
              return (
                <section key={group.title}>
                  <h2>{group.title}</h2>
                  <ul>
                    {group.links
                      .map((link) => {
                        return (
                          <li key={link.href}>
                            <a
                              href={link.href}
                              aria-current={link.href === `#${current}` ? 'page' : undefined}
                              onClick={onFollow}
                            >
                              {link.title}
                            </a>
                          </li>
                        );
                      })}
                  </ul>
                </section>
              );
            })}
        </ScrollArea>
      </div>
    </nav>
  );
};
