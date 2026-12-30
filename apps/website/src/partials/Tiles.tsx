import { LinkOverlay } from '@burni-ui/react';

import {
  linkTo,
  OVERVIEW,
  placeOf,
} from '../utils/routeUtils.ts';

import type { Category } from '../catalog.ts';

interface TilesProps {
  readonly categories: readonly Category[];
}

export const Tiles = ({ categories }: TilesProps) => {
  return categories
    .map((category) => {
      return (
        <section className="group" key={category.slug}>
          <h2 id={placeOf('components', OVERVIEW, category.slug)}>{category.title}</h2>
          <ul className="tiles">
            {category.entries
              .map((entry) => {
                return (
                  <li className="tile" key={entry.slug}>
                    <LinkOverlay href={linkTo('components', entry.slug)}>{entry.title}</LinkOverlay>
                    <p>{entry.summary}</p>
                  </li>
                );
              })}
          </ul>
        </section>
      );
    });
};
