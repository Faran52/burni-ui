import {
  Material,
  SegmentedControl,
  ToastProvider,
} from '@burni-ui/react';
import { useEffect } from 'react';

import { ComponentPage } from './pages/ComponentPage.tsx';
import { GuidePage } from './pages/GuidePage.tsx';
import { Home } from './pages/Home.tsx';
import { SideNav } from './partials/SideNav.tsx';
import { linkTo, useRoute } from './utils/routeUtils.ts';
import { setTheme, useTheme } from './utils/themeUtils.ts';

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

export const App = () => {
  const [section = '', slug = ''] = useRoute();
  const theme = useTheme();
  const onComponent = section === 'components';
  const onGuide = section === 'guides';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [section, slug]);

  return (
    <Material>
      <ToastProvider>
        <header className="top">
          <a className="brand" href={linkTo()}>burni-ui</a>
          <nav aria-label="Site">
            <a href={linkTo('guides', 'getting-started')} aria-current={onGuide ? 'true' : undefined}>Guides</a>
            <a href={linkTo('components', 'button')} aria-current={onComponent ? 'true' : undefined}>Components</a>
            <a href={REPOSITORY}>GitHub</a>
          </nav>
          <div className="theme">
            <SegmentedControl
              label="Theme"
              options={THEMES}
              value={theme}
              onChange={setTheme}
            />
          </div>
        </header>
        {onComponent || onGuide
          ? (
              <div className="shell">
                <SideNav current={slug} />
                {onGuide ? <GuidePage slug={slug} /> : <ComponentPage slug={slug} />}
              </div>
            )
          : <Home />}
      </ToastProvider>
    </Material>
  );
};
