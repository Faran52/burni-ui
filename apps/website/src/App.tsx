import {
  Material,
  SegmentedControl,
  SkipNav,
  ToastProvider,
} from '@burni-ui/react';

import { ComponentPage } from './pages/ComponentPage.tsx';
import { GuidePage } from './pages/GuidePage.tsx';
import { Home } from './pages/Home.tsx';
import { Overview } from './pages/Overview.tsx';
import { GlassSettings } from './partials/GlassSettings.tsx';
import { SideNav } from './partials/SideNav.tsx';
import { SiteMenu } from './partials/SiteMenu.tsx';
import { useArrival } from './utils/arrivalUtils.ts';
import { useGlass } from './utils/glassUtils.ts';
import {
  linkTo,
  OVERVIEW,
  placeOf,
  useRoute,
} from './utils/routeUtils.ts';
import { setTheme, useTheme } from './utils/themeUtils.ts';

interface OpenPageProps {
  readonly section: string;
  readonly slug: string;
}

const REPOSITORY = 'https://github.com/Faran52/burni-ui';

const THEMES = [
  {
    value: 'dark',
    label: 'Dark',
  },
  {
    value: 'light',
    label: 'Light',
  },
] as const;

const SECTIONS = ['components', 'guides'];

const OpenPage = ({ section, slug }: OpenPageProps) => {
  if (section === 'guides') {
    return <GuidePage slug={slug} />;
  }

  return slug === '' ? <Overview /> : <ComponentPage slug={slug} />;
};

export const App = () => {
  const [section = '', name = ''] = useRoute();
  const theme = useTheme();
  const slug = name === OVERVIEW ? '' : name;
  const inSection = SECTIONS.includes(section);
  const page = inSection ? placeOf(section, slug) : placeOf();

  useArrival(page);

  const { refraction } = useGlass();

  return (
    <Material refraction={refraction}>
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
          <div className="theme">
            <GlassSettings />
            <SegmentedControl
              label="Theme"
              options={THEMES}
              value={theme}
              onValueChange={setTheme}
            />
          </div>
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
      </ToastProvider>
    </Material>
  );
};
