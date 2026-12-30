import { CodeBlock, SegmentedControl } from '@burni-ui/react';
import {
  accents,
  lines,
  radius,
  status,
  surfaces,
  text,
} from '@burni-ui/tokens';
import { useEffect, useState } from 'react';

import { GuideHeading } from '../partials/GuideHeading.tsx';
import { TokenTable } from '../partials/TokenTable.tsx';
import { linkTo } from '../utils/routeUtils.ts';

const ACCENTS = [
  {
    value: accents.primary,
    label: 'Ember',
  },
  {
    value: '#0a7d5a',
    label: 'Green',
  },
  {
    value: '#7a4fd6',
    label: 'Purple',
  },
  {
    value: '#1a6fe0',
    label: 'Blue',
  },
];

const LIGHT = '<html data-theme="light">';

const FLAT = `<Material tier="flat">
  <Table label="Invoices" columns={columns} rows={rows} />
</Material>`;

const CLEAR = `:root {
  --glass-clear: .75;
}`;

const STRAIGHT = '<Material refraction={false}>{children}</Material>';

export const Theming = () => {
  const [accent, setAccent] = useState<string>(accents.primary);

  useEffect(() => {
    const { style } = document.documentElement;

    style.setProperty('--primary', accent);

    return () => {
      style.removeProperty('--primary');
    };
  }, [accent]);

  return (
    <>
      <GuideHeading guide="theming" title="Change the accent" />
      <p>Pick a colour: this whole site follows, because it is built with the kit.</p>
      <SegmentedControl
        label="Accent"
        options={ACCENTS}
        value={accent}
        onValueChange={setAccent}
      />
      <CodeBlock code={`:root {\n  --primary: ${accent};\n}`} language="css" />
      <p>
        Put it on :root. The focus ring and the accent as text are worked out there from --primary, and popups are
        drawn at the end of the body, so a change further in misses them. White text sits on the accent: keep the
        two at a contrast of 4.5 or more, or change --primary-foreground as well.
      </p>

      <GuideHeading guide="theming" title="Light or dark" />
      <p>The kit is dark until the page says otherwise. The switch at the top of this page sets one attribute.</p>
      <CodeBlock code={LIGHT} language="html" />
      <p>
        Every colour, line and shadow follows it, popups too. To follow the reader’s system, set the attribute
        from the prefers-color-scheme media query.
      </p>

      <GuideHeading guide="theming" title="Glass or flat" />
      <p>
        <a href={linkTo('components', 'material')}>Material</a>
        {' '}
        has two tiers. chrome is glass and shadow, for controls that float over content. flat is for the content
        itself.
      </p>
      <CodeBlock code={FLAT} language="tsx" />
      <p>
        --glass-clear sets how much the glass lets through, from 0, tinted, to 1, clear. It starts at 0.5, and on :root
        it changes every panel at once. The clearer it is, the harder text on it is to read over a busy page.
      </p>
      <CodeBlock code={CLEAR} language="css" />
      <p>
        Glass also bends what is behind its edge. Turn that off with refraction. Panels bend in Chrome, Edge and other
        Chromium browsers; in Safari and Firefox they are the same glass without the bend. The knobs of a slider and a
        switch bend in every browser.
      </p>
      <CodeBlock code={STRAIGHT} language="tsx" />

      <GuideHeading guide="theming" title="Comfort settings" />
      <p>The kit follows the reader’s system settings for reduced motion and for more contrast. You set nothing.</p>

      <GuideHeading guide="theming" title="Colours" />
      <p>Each name is a role, not a shade. --faint and --dim are for marks and disabled text, not for reading.</p>
      <TokenTable
        title="Surfaces"
        tokens={surfaces}
        swatch
      />
      <TokenTable
        title="Lines"
        tokens={lines}
        swatch
      />
      <TokenTable
        title="Text"
        tokens={text}
        swatch
      />
      <TokenTable
        title="Accent"
        tokens={accents}
        swatch
      />
      <TokenTable
        title="Status"
        tokens={status}
        swatch
      />

      <GuideHeading guide="theming" title="Shape" />
      <TokenTable title="Radius" tokens={radius} />

      <GuideHeading guide="theming" title="What not to touch" />
      <p>Properties that start with --burni- belong to one component and can change in any release.</p>
    </>
  );
};
