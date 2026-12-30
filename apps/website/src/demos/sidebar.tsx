import {
  Avatar,
  Sidebar,
  Switch,
} from '@burni-ui/react';
import { useState } from 'react';

const icon = (path: string) => {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
};

const HOME = icon('M2.5 7 8 2.5 13.5 7v6.5h-11z');
const LIST = icon('M3 4h10M3 8h10M3 12h6');
const FOLDER = icon('M2 4.5h4.5l1.5 2h6v6.5H2z');
const CHART = icon('M3 13V8M8 13V3M13 13V6');

const PAGES = {
  value: 'pages',
  links: [
    {
      label: 'Sidebar',
      href: '#/components/sidebar',
      icon: HOME,
      current: true,
    },
    {
      label: 'Navigation menu',
      href: '#/components/navigation-menu',
      icon: LIST,
    },
  ],
};

const DATA = {
  value: 'data',
  heading: 'Data',
  links: [
    {
      label: 'Table',
      href: '#/components/table',
      icon: FOLDER,
    },
    {
      label: 'Metric card',
      href: '#/components/metric-card',
      icon: CHART,
    },
  ],
};

const GROUPS = [PAGES, DATA];

const STACKED = {
  display: 'grid',
  gap: 16,
};

const SHORT = { height: 220 };

// Links in groups, with the page you are on marked. A group can go without a heading.
export const Basic = () => {
  return <Sidebar label="Example" groups={GROUPS} />;
};

// Collapsed, only the icons stay, and a tooltip names each one.
export const Collapsed = () => {
  const [collapsed, setCollapsed] = useState(true);

  return (
    <div style={STACKED}>
      <Switch
        label="Collapsed"
        checked={collapsed}
        showLabel
        onCheckedChange={setCollapsed}
      />
      <Sidebar
        label="Collapsed example"
        groups={GROUPS}
        collapsed={collapsed}
      />
    </div>
  );
};

const NAMES_ONLY = [
  {
    value: 'names',
    heading: 'Docs',
    links: [
      {
        label: 'Accordion',
        href: '#/components/accordion',
      },
      {
        label: 'Sidebar',
        href: '#/components/sidebar',
        current: true,
      },
      {
        label: 'Table',
        href: '#/components/table',
      },
    ],
  },
];

// Icons are optional. Collapsed, a link without one shows its first letter.
export const WithoutIcons = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div style={STACKED}>
      <Switch
        label="Collapsed"
        checked={collapsed}
        showLabel
        onCheckedChange={setCollapsed}
      />
      <Sidebar
        label="Without icons"
        groups={NAMES_ONLY}
        collapsed={collapsed}
      />
    </div>
  );
};

// The head and the foot stay where they are while the links between them scroll.
export const HeadAndFoot = () => {
  return (
    <div style={SHORT}>
      <Sidebar
        label="With a head and a foot"
        groups={GROUPS}
        header={<strong>Acme</strong>}
        footer={<Avatar name="Ada Lovelace" size="sm" />}
      />
    </div>
  );
};
