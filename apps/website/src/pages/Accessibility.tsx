import { CodeBlock } from '@burni-ui/react';

import { GuideHeading } from '../partials/GuideHeading.tsx';
import { linkTo } from '../utils/routeUtils.ts';

const RTL = `<Material dir="rtl">
  <App />
</Material>`;

export const Accessibility = () => {
  return (
    <>
      <GuideHeading guide="accessibility" title="What the kit does" />
      <p>
        Every component works from the keyboard and tells a screen reader what it is and what state it is in. A dialog
        keeps the focus inside and gives it back when it closes. Each example on this site is checked with axe in a
        real browser, in dark and in light.
      </p>

      <GuideHeading guide="accessibility" title="What is left to you" />
      <ul>
        <li>Label every field and every icon button. The types ask for it.</li>
        <li>Write errors that say how to put things right.</li>
        <li>Keep white text on your accent at a contrast of 4.5 or more.</li>
        <li>
          Add
          {' '}
          <a href={linkTo('components', 'skip-nav')}>SkipNav</a>
          {' '}
          to a page with a long menu.
        </li>
      </ul>

      <GuideHeading guide="accessibility" title="System settings" />
      <p>
        Motion gives way to reduced motion. Glass turns solid for reduced transparency and for more contrast. You set
        nothing.
      </p>

      <GuideHeading guide="accessibility" title="Text on glass" />
      <p>
        Quieter text grows stronger as the glass clears. At the default clearness it keeps a contrast of 4.5 even
        over a white page or a black one. Clearer than that, a bright or busy page can win, so keep clear glass for
        calm ones.
      </p>

      <GuideHeading guide="accessibility" title="Right to left" />
      <p>
        Set dir on
        {' '}
        <a href={linkTo('components', 'material')}>Material</a>
        . Layout, arrow keys and popups follow it.
      </p>
      <CodeBlock code={RTL} language="tsx" />

      <GuideHeading guide="accessibility" title="Browsers" />
      <p>
        The tests run in Chromium. The edge of a glass panel bends what is behind it only there; Safari and Firefox
        draw the same glass without the bend.
      </p>
    </>
  );
};
