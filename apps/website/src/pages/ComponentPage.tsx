import { CodeLine } from '@burni-ui/react';

import { categories, componentsOf } from '../catalog.ts';
import { demos } from '../generated/demos.ts';
import { ApiTable } from '../partials/ApiTable.tsx';
import { Contents } from '../partials/Contents.tsx';
import { Demo } from '../partials/Demo.tsx';
import { Neighbours } from '../partials/Neighbours.tsx';
import { Page } from '../partials/Page.tsx';
import { UsageLists } from '../partials/UsageLists.tsx';
import { USAGE } from '../usage.ts';
import { linkTo, placeOf } from '../utils/routeUtils.ts';

import type { ComponentType } from 'react';

interface ComponentPageProps {
  readonly slug: string;
}

const MODULES = import.meta.glob<Readonly<Record<string, ComponentType>>>('../demos/*.tsx', { eager: true });

export const ComponentPage = ({ slug }: ComponentPageProps) => {
  const place = placeOf('components', slug);
  const entry = categories
    .flatMap((category) => {
      return category.entries;
    })
    .find((candidate) => {
      return candidate.slug === slug;
    });

  if (entry === undefined) {
    return (
      <Page
        place={place}
        title="No such component"
        lead={<a href={linkTo('components')}>See all of them</a>}
      />
    );
  }

  const components = componentsOf(slug);
  const shapes = components
    .flatMap((component) => {
      const all = [component, ...component.shapes];

      return all;
    });
  const names = components
    .map((component) => {
      return component.name;
    });
  const examples = demos[slug] ?? [];
  const module = MODULES[`../demos/${slug}.tsx`];
  const usage = USAGE[slug];

  const usagePlace = placeOf('components', slug, 'when-to-use');
  const examplesPlace = placeOf('components', slug, 'examples');
  const apiPlace = placeOf('components', slug, 'api');

  const usageItem = {
    value: usagePlace,
    label: 'When to use',
    depth: 2,
  };
  const exampleItems = examples
    .map((demo) => {
      const item = {
        value: placeOf('components', slug, demo.name),
        label: demo.title,
        depth: 3,
      };

      return item;
    });
  const shapeItems = shapes
    .map((shape) => {
      const item = {
        value: placeOf('components', slug, 'api', shape.name),
        label: shape.name,
        depth: 3,
      };

      return item;
    });
  const items = [
    ...(usage === undefined ? [] : [usageItem]),
    {
      value: examplesPlace,
      label: 'Examples',
      depth: 2,
    },
    ...exampleItems,
    {
      value: apiPlace,
      label: 'API',
      depth: 2,
    },
    ...shapeItems,
  ];

  return (
    <>
      <Page
        place={place}
        title={entry.title}
        lead={entry.summary}
      >
        <CodeLine language="tsx" text={`import { ${names.join(', ')} } from '@burni-ui/react';`} />

        {usage !== undefined && (
          <>
            <h2 id={usagePlace}>When to use</h2>
            <UsageLists usage={usage} />
          </>
        )}

        <h2 id={examplesPlace}>Examples</h2>
        {examples
          .map((demo) => {
            const render = module?.[demo.name];

            return render !== undefined && (
              <Demo
                key={demo.name}
                place={placeOf('components', slug, demo.name)}
                demo={demo}
                render={render}
              />
            );
          })}

        <h2 id={apiPlace}>API</h2>
        {shapes
          .map((shape) => {
            return (
              <ApiTable
                key={shape.name}
                place={placeOf('components', slug, 'api', shape.name)}
                shape={shape}
              />
            );
          })}

        <Neighbours slug={slug} />
      </Page>
      <Contents items={items} />
    </>
  );
};
