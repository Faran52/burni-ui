import { CodeLine, EmptyState } from '@burni-ui/react';

import { categories, componentsOf } from '../catalog.ts';
import { demos } from '../generated/demos.ts';
import { ApiTable } from '../partials/ApiTable.tsx';
import { Demo } from '../partials/Demo.tsx';

import type { ComponentType, MouseEvent } from 'react';

interface ComponentPageProps {
  readonly slug: string;
}

const MODULES = import.meta.glob<Readonly<Record<string, ComponentType>>>('../demos/*.tsx', { eager: true });

// The hash holds the page, so a jump within it scrolls instead of navigating.
const jump = (event: MouseEvent<HTMLAnchorElement>) => {
  event.preventDefault();

  const id = event.currentTarget.hash.slice(1);

  document
    .getElementById(id)
    ?.scrollIntoView({ block: 'start' });
};

export const ComponentPage = ({ slug }: ComponentPageProps) => {
  const entry = categories
    .flatMap((category) => {
      return category.entries;
    })
    .find((candidate) => {
      return candidate.slug === slug;
    });

  if (entry === undefined) {
    return <main className="page"><EmptyState title="No such component" hint="Pick one from the list." /></main>;
  }

  const shapes = componentsOf(slug)
    .flatMap((component) => {
      const all = [component, ...component.shapes];

      return all;
    });
  const names = componentsOf(slug)
    .map((component) => {
      return component.name;
    });
  const examples = demos[slug] ?? [];
  const module = MODULES[`../demos/${slug}.tsx`];

  return (
    <>
      <main className="page" key={slug}>
        <h1>{entry.title}</h1>
        <p className="lead">{entry.summary}</p>
        <CodeLine language="tsx" text={`import { ${names.join(', ')} } from '@burni-ui/react';`} />

        <h2 id="examples">Examples</h2>
        {examples.length === 0 && <EmptyState title="Examples are on their way" hint="The API below is complete." />}
        {examples
          .map((demo) => {
            const render = module?.[demo.name];

            return render !== undefined && (
              <Demo
                key={demo.name}
                demo={demo}
                render={render}
              />
            );
          })}

        <h2 id="api">API</h2>
        {shapes
          .map((shape) => {
            return <ApiTable key={shape.name} shape={shape} />;
          })}
      </main>
      <nav className="toc" aria-label="On this page">
        <h2>On this page</h2>
        <ul>
          {examples
            .map((demo) => {
              return <li key={demo.name}><a href={`#${demo.name}`} onClick={jump}>{demo.title}</a></li>;
            })}
          <li><a href="#api" onClick={jump}>API</a></li>
        </ul>
      </nav>
    </>
  );
};
