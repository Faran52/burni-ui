import { Breadcrumb } from '@burni-ui/react';

const CRUMBS = [
  {
    label: 'Projects',
    href: '#/',
  },
  {
    label: 'burni-ui',
    href: '#/components/button',
  },
  { label: 'Settings' },
];

// The last crumb is the page you are on, so it is not a link.
export const Basic = () => {
  return <Breadcrumb items={CRUMBS} />;
};
