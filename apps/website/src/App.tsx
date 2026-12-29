import { Material, ToastProvider } from '@burni-ui/react';
import { useEffect } from 'react';

import { ComponentPage } from './pages/ComponentPage.tsx';
import { Home } from './pages/Home.tsx';
import { SideNav } from './partials/SideNav.tsx';
import { linkTo, useRoute } from './utils/routeUtils.ts';

const REPOSITORY = 'https://github.com/Faran52/burni-ui';

export const App = () => {
  const [section = '', slug = ''] = useRoute();
  const onComponent = section === 'components';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [section, slug]);

  return (
    <Material>
      <ToastProvider>
        <header className="top">
          <a className="brand" href={linkTo()}>burni-ui</a>
          <nav aria-label="Site">
            <a href={linkTo('components', 'button')} aria-current={onComponent ? 'true' : undefined}>Components</a>
            <a href={REPOSITORY}>GitHub</a>
          </nav>
        </header>
        {onComponent
          ? (
              <div className="shell">
                <SideNav current={slug} />
                <ComponentPage slug={slug} />
              </div>
            )
          : <Home />}
      </ToastProvider>
    </Material>
  );
};
