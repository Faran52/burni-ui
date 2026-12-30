import { guides } from '../guides.ts';
import { Contents } from '../partials/Contents.tsx';
import { Page } from '../partials/Page.tsx';
import {
  linkTo,
  nameOf,
  placeOf,
} from '../utils/routeUtils.ts';

interface GuidePageProps {
  readonly slug: string;
}

export const GuidePage = ({ slug }: GuidePageProps) => {
  const place = placeOf('guides', slug);
  const guide = guides
    .find((candidate) => {
      return candidate.slug === slug;
    });

  if (guide === undefined) {
    return (
      <Page place={place} title="Guides">
        <ul className="guides">
          {guides
            .map((candidate) => {
              return (
                <li key={candidate.slug}>
                  <a href={linkTo('guides', candidate.slug)}>{candidate.title}</a>
                  <p>{candidate.summary}</p>
                </li>
              );
            })}
        </ul>
      </Page>
    );
  }

  const items = guide.sections
    .map((title) => {
      const name = nameOf(title);
      const item = {
        value: placeOf('guides', slug, name),
        label: title,
        depth: 2,
      };

      return item;
    });

  const Body = guide.page;

  return (
    <>
      <Page
        place={place}
        title={guide.title}
        lead={guide.summary}
      >
        <div className="guide"><Body /></div>
      </Page>
      <Contents items={items} />
    </>
  );
};
