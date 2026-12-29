import { EmptyState } from '@burni-ui/react';

import { guides } from '../guides.ts';

interface GuidePageProps {
  readonly slug: string;
}

export const GuidePage = ({ slug }: GuidePageProps) => {
  const guide = guides
    .find((candidate) => {
      return candidate.slug === slug;
    });

  if (guide === undefined) {
    return <main className="page"><EmptyState title="No such guide" hint="Pick one from the list." /></main>;
  }

  const Page = guide.page;

  return (
    <main className="page guide">
      <h1>{guide.title}</h1>
      <Page />
    </main>
  );
};
