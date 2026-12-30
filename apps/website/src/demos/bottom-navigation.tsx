import {
  BottomNavigation,
  Material,
  ScrollArea,
  Stack,
} from '@burni-ui/react';

import type { FC } from 'react';

interface GlyphProps {
  readonly path: string;
}

const Glyph: FC<GlyphProps> = ({ path }) => {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
};

const PAGES = [
  {
    label: 'Home',
    href: '#/',
    icon: <Glyph path="M3 8.5 9 3l6 5.5V15h-4v-4H7v4H3z" />,
  },
  {
    label: 'Navigation',
    href: '#/components/bottom-navigation',
    icon: <Glyph path="M3 3.5h12v11H3zM3 11h12" />,
  },
  {
    label: 'Button',
    href: '#/components/button',
    icon: <Glyph path="M6 6h6a3 3 0 0 1 0 6H6a3 3 0 0 1 0-6z" />,
  },
];

const RUNS = Array.from({ length: 12 }, (_, index) => {
  return `Run ${String(index + 1)}`;
});

const HERE = '#/components/bottom-navigation';

// Three to five pages, each with an icon and a short label. The page you are on is marked by its address.
export const Basic = () => {
  return <BottomNavigation items={PAGES} current={HERE} />;
};

// It sticks to the bottom of what scrolls, and keeps its own place, so it never covers the end of the page.
export const OverContent = () => {
  return (
    <ScrollArea label="Page" maxHeight="14rem">
      <Stack gap="md">
        {RUNS
          .map((run) => {
            return <span key={run}>{run}</span>;
          })}
      </Stack>
      <BottomNavigation
        items={PAGES}
        current={HERE}
        label="Over content"
      />
    </ScrollArea>
  );
};

// Flat, it is ink on paper instead of glass.
export const Flat = () => {
  return (
    <Material tier="flat">
      <BottomNavigation
        items={PAGES}
        current={HERE}
        label="Flat"
      />
    </Material>
  );
};
