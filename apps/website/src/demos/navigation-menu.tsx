import { NavigationMenu } from '@burni-ui/react';

const LEARN = {
  value: 'learn',
  label: 'Learn',
  links: [
    {
      label: 'Button',
      href: '#/components/button',
      detail: 'Starts an action.',
    },
    {
      label: 'Menu',
      href: '#/components/menu',
      detail: 'A list of actions behind a button.',
    },
  ],
};

const OVERLAYS = {
  value: 'overlays',
  label: 'Overlays',
  links: [
    {
      label: 'Dialog',
      href: '#/components/dialog',
    },
    {
      label: 'Popover',
      href: '#/components/popover',
    },
  ],
};

const HOME = {
  value: 'home',
  label: 'Home',
  href: '#/',
};

const ITEMS = [
  LEARN,
  OVERLAYS,
  HOME,
];

// An item with links opens a panel on hover or a press, and one with an address is a plain link.
export const Basic = () => {
  return (
    <NavigationMenu
      label="Example"
      items={ITEMS}
    />
  );
};

const HERE = {
  value: 'here',
  label: 'Navigation',
  links: [
    {
      label: 'Navigation menu',
      href: '#/components/navigation-menu',
      current: true,
    },
    {
      label: 'Breadcrumb',
      href: '#/components/breadcrumb',
    },
  ],
};

const PLACED = [HOME, HERE];

// The page you are on is marked, and so is the item whose panel holds it.
export const Current = () => {
  return <NavigationMenu label="Current page" items={PLACED} />;
};

const PANELS = [LEARN, OVERLAYS];

// Without hover, a panel opens only when it is pressed.
export const PressOnly = () => {
  return (
    <NavigationMenu
      label="Press only"
      items={PANELS}
      disableHoverTrigger
      disablePointerLeaveClose
    />
  );
};
