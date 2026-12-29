import { prefersReducedMotion } from '@burni-ui/design';
import { useSyncExternalStore } from 'react';

const subscribe = (onChange: () => void): (() => void) => {
  const query = window.matchMedia('(prefers-reduced-motion: reduce)');

  query.addEventListener('change', onChange);

  return () => {
    query.removeEventListener('change', onChange);
  };
};

const onServer = (): boolean => {
  return false;
};

export const useReducedMotion = (): boolean => {
  return useSyncExternalStore(subscribe, prefersReducedMotion, onServer);
};
