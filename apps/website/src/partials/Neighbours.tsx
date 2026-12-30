import { categories } from '../catalog.ts';
import { linkTo } from '../utils/routeUtils.ts';

interface NeighboursProps {
  readonly slug: string;
}

const entries = categories
  .flatMap((category) => {
    return category.entries;
  });

export const Neighbours = ({ slug }: NeighboursProps) => {
  const place = entries
    .findIndex((entry) => {
      return entry.slug === slug;
    });
  const previous = entries[place - 1];
  const next = entries[place + 1];

  return (
    <nav className="neighbours" aria-label="Previous and next">
      {previous !== undefined && (
        <a href={linkTo('components', previous.slug)}>
          <span>Previous</span>
          {previous.title}
        </a>
      )}
      {next !== undefined && (
        <a className="next" href={linkTo('components', next.slug)}>
          <span>Next</span>
          {next.title}
        </a>
      )}
    </nav>
  );
};
