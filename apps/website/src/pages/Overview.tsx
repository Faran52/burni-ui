import { EmptyState, Input } from '@burni-ui/react';
import { useState } from 'react';

import { Contents } from '../partials/Contents.tsx';
import { Page } from '../partials/Page.tsx';
import { Tiles } from '../partials/Tiles.tsx';
import { OVERVIEW, placeOf } from '../utils/routeUtils.ts';
import { searchCategories } from '../utils/searchUtils.ts';

export const Overview = () => {
  const [query, setQuery] = useState('');
  const shown = searchCategories(query);
  const count = shown
    .flatMap((category) => {
      return category.entries;
    })
    .length;

  const items = shown
    .map((category) => {
      const item = {
        value: placeOf('components', OVERVIEW, category.slug),
        label: category.title,
        depth: 2,
      };

      return item;
    });

  const clear = () => {
    setQuery('');
  };

  return (
    <>
      <Page
        place={placeOf('components')}
        title="Components"
        lead="Everything in the kit, by what it is for."
      >
        <div className="finder">
          <Input
            label="Find a component"
            hideLabel
            placeholder="Find a component"
            value={query}
            onValueChange={setQuery}
            onClear={clear}
          />
          <p role="status">{count === 1 ? '1 component' : `${String(count)} components`}</p>
        </div>
        {count === 0 && <EmptyState title="Nothing matches" hint="Try a shorter word, or what it does." />}
        <Tiles categories={shown} />
      </Page>
      <Contents items={items} />
    </>
  );
};
