import {
  Material,
  SkipNav,
  ToastProvider,
} from '@burni-ui/react';

import { ComponentPage } from './pages/ComponentPage.tsx';
import { GuidePage } from './pages/GuidePage.tsx';
import { Home } from './pages/Home.tsx';
import { Overview } from './pages/Overview.tsx';
import { Settings } from './partials/Settings.tsx';
import { SideNav } from './partials/SideNav.tsx';
import { SiteMenu } from './partials/SiteMenu.tsx';
import { useArrival } from './utils/arrivalUtils.ts';
import {
  linkTo,
  OVERVIEW,
  placeOf,
  useRoute,
} from './utils/routeUtils.ts';
import { useSetting } from './utils/settingsUtils.ts';

interface OpenPageProps {
  readonly section: string;
  readonly slug: string;
}

const REPOSITORY = 'https://github.com/Faran52/burni-ui';

const SECTIONS = ['components', 'guides'];

const OpenPage = ({ section, slug }: OpenPageProps) => {
  if (section === 'guides') {
    return <GuidePage slug={slug} />;
  }

  return slug === '' ? <Overview /> : <ComponentPage slug={slug} />;
};

export const App = () => {
  const [section = '', name = ''] = useRoute();
  const tier = useSetting('tier');
  const refraction = useSetting('refraction');
  const slug = name === OVERVIEW ? '' : name;
  const inSection = SECTIONS.includes(section);
  const page = inSection ? placeOf(section, slug) : placeOf();

  useArrival(page);

  return (
    <Material tier={tier} refraction={refraction}>
      <ToastProvider>
        <header className="top">
          <SkipNav targetId={page} />
          <SiteMenu current={page} repository={REPOSITORY} />
          <a className="brand" href={linkTo()}>burni-ui</a>
          <nav aria-label="Site">
            <a
              href={linkTo('guides', 'getting-started')}
              aria-current={section === 'guides' ? 'true' : undefined}
            >
              Guides
            </a>
            <a href={linkTo('components')} aria-current={section === 'components' ? 'true' : undefined}>Components</a>
            <a href={REPOSITORY}>GitHub</a>
          </nav>
        </header>
        {inSection
          ? (
              <div className="shell">
                <aside className="shell-side"><SideNav current={page} /></aside>
                <OpenPage
                  key={page}
                  section={section}
                  slug={slug}
                />
              </div>
            )
          : <Home />}
        <Settings />
      </ToastProvider>
    </Material>
  );
};
