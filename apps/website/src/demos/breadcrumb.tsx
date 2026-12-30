import {
  Breadcrumb,
} from '@burni-ui/react';
import { useState } from 'react';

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

// Any character can stand between the crumbs.
export const Separator = () => {
  return (
    <Breadcrumb
      label="With a slash"
      items={CRUMBS}
      separator="/"
    />
  );
};

const ROOT = [{ label: 'All files' }];

// A crumb can act instead of linking, for a path that lives on one page.
export const WithClick = () => {
  const [open, setOpen] = useState(true);

  const back = () => {
    setOpen(false);
  };

  const inside = [{ label: 'All files', onClick: back }, { label: 'Reports' }];
  return <Breadcrumb label="Folders" items={open ? inside : ROOT} />;
};
