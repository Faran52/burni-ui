import { useSyncExternalStore } from 'react';

export interface Glass {
  // From 0, tinted, to 1, clear.
  readonly clear: number;
  readonly refraction: boolean;
}

const listeners = new Set<() => void>();

let glass: Glass = {
  clear: 0.5,
  refraction: true,
};

const readGlass = (): Glass => {
  return glass;
};

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);

  return () => {
    listeners.delete(onChange);
  };
};

export const setGlass = (next: Partial<Glass>): void => {
  glass = {
    ...glass,
    ...next,
  };

  document.documentElement.style.setProperty('--glass-clear', String(glass.clear));

  listeners
    .forEach((listener) => {
      listener();
    });
};

export const useGlass = (): Glass => {
  return useSyncExternalStore(subscribe, readGlass);
};
