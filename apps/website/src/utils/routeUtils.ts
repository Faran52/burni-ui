import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange);

  return () => {
    window.removeEventListener('hashchange', onChange);
  };
};

const readHash = (): string => {
  return window.location.hash.replace(/^#\/?/, '');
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
