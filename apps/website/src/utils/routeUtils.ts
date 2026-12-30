import { useSyncExternalStore } from 'react';

// Stands where a component would in the address of a heading on the page that lists them all.
export const OVERVIEW = 'overview';

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange);

  return () => {
    window.removeEventListener('hashchange', onChange);
  };
};

let address = '';

// A hash with no slash is a place inside an example, which leaves the page open.
export const readAddress = (): string => {
  // TableOfContents encodes the id it links to, slashes and all.
  const hash = window.location.hash.replaceAll('%2F', '/');

  if (hash === '' || hash.startsWith('#/')) {
    address = hash.slice(2);
  }

  return address;
};

// In the hash, because GitHub Pages answers an unknown path with a 404.
export const useRoute = (): readonly string[] => {
  const current = useSyncExternalStore(subscribe, readAddress);

  return current
    .split('/')
    .filter(Boolean);
};

// The id of a page or of a heading on it, so its address is also a link the browser can follow.
export const placeOf = (...parts: readonly string[]): string => {
  return `/${parts
    .filter(Boolean)
    .join('/')}`;
};

export const linkTo = (...parts: readonly string[]): string => {
  return `#${placeOf(...parts)}`;
};

// How a heading reads in an address.
export const nameOf = (title: string): string => {
  return title
    .toLowerCase()
    .replaceAll(' ', '-');
};
