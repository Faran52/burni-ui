import { Input } from '@burni-ui/react';
import { useState } from 'react';

import { categories } from '../catalog.ts';
import { linkTo } from '../utils/routeUtils.ts';

interface SideNavProps {
  readonly current: string;
}

export const SideNav = ({ current }: SideNavProps) => {
  const [query, setQuery] = useState('');
  const wanted = query
    .trim()
    .toLowerCase();

  const shown = categories
    .map((category) => {
      const entries = category.entries
        .filter((entry) => {
          return `${entry.title} ${entry.summary}`
            .toLowerCase()
            .includes(wanted);
        });
      const kept = {
        title: category.title,
        entries,
      };

      return kept;
    })
    .filter((category) => {
      return category.entries.length > 0;
    });

  return (
    <nav className="side" aria-label="Components">
      <Input
        label="Search components"
        hideLabel
        placeholder="Search components"
        value={query}
        onInput={setQuery}
      />
      {shown.length === 0 && <p className="side-empty">Nothing matches.</p>}
      {shown
        .map((category) => {
          return (
            <section key={category.title}>
              <h2>{category.title}</h2>
              <ul>
                {category.entries
                  .map((entry) => {
                    return (
                      <li key={entry.slug}>
                        <a
                          href={linkTo('components', entry.slug)}
                          aria-current={entry.slug === current ? 'page' : undefined}
                        >
                          {entry.title}
                        </a>
                      </li>
                    );
                  })}
              </ul>
            </section>
          );
        })}
    </nav>
  );
};
