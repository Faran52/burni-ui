import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange);

  return () => {
    window.removeEventListener('hashchange', onChange);
  };
};

let address = '';

// A hash with no slash is a place on the page that is open, which stays open.
const readHash = (): string => {
  const { hash } = window.location;

  if (hash === '' || hash.startsWith('#/')) {
    address = hash.slice(2);
  }

  return address;
};

// In the hash, because GitHub Pages answers an unknown path with a 404.
export const useRoute = (): readonly string[] => {
  const hash = useSyncExternalStore(subscribe, readHash);

  return hash
    .split('/')
    .filter(Boolean);
};

export const linkTo = (...parts: readonly string[]): string => {
  return `#/${parts.join('/')}`;
};
