import { CodeBlock, SegmentedControl } from '@burni-ui/react';
import {
  accents,
  lines,
  radius,
  status,
  surfaces,
  text,
} from '@burni-ui/tokens';

import { GuideHeading } from '../partials/GuideHeading.tsx';
import { TokenTable } from '../partials/TokenTable.tsx';
import { linkTo } from '../utils/routeUtils.ts';
import {
  accentOf,
  change,
  useSetting,
} from '../utils/settingsUtils.ts';

const EMBER = 'ember';

const HUES: Readonly<Record<string, number>> = {
  green: 160,
  purple: 295,
  blue: 255,
};

const ACCENTS = [
  {
    value: EMBER,
    label: 'Ember',
  },
  {
    value: 'green',
    label: 'Green',
  },
  {
    value: 'purple',
    label: 'Purple',
  },
  {
    value: 'blue',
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
  const hue = useSetting('hue');
  const accent = hue === null ? accents.primary : accentOf(hue);
  const named = Object.entries(HUES)
    .find(([, at]) => {
      return at === hue;
    });
  const picked = hue === null ? EMBER : named?.[0] ?? '';

  const pick = (name: string) => {
    change({ hue: HUES[name] ?? null });
  };

  return (
    <>
      <GuideHeading guide="theming" title="Change the accent" />
      <p>
        Pick a colour here, or any other under Settings in the corner. This whole site follows, because it is built
        with the kit.
      </p>
      <SegmentedControl
        label="Accent"
        options={ACCENTS}
        value={picked}
        onValueChange={pick}
      />
      <CodeBlock code={`:root {\n  --primary: ${accent};\n}`} language="css" />
      <p>
        Put it on :root. The focus ring and the accent as text are worked out there from --primary, and popups are
        drawn at the end of the body, so a change further in misses them. White text sits on the accent: keep the
        two at a contrast of 4.5 or more, or change --primary-foreground as well.
      </p>

      <GuideHeading guide="theming" title="Light or dark" />
      <p>The kit is dark until the page says otherwise. Settings, in the corner of this page, sets one attribute.</p>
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
      <p>
        The kit follows the reader’s system settings for reduced motion, reduced transparency and more contrast. You
        set nothing.
      </p>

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
