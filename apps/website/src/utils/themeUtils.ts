import { useSyncExternalStore } from 'react';

export type Theme = 'dark' | 'light';

const KEY = 'burni-ui-theme';
const listeners = new Set<() => void>();

// index.html puts the saved one here before the page is drawn, so it never opens in the wrong one.
const readTheme = (): Theme => {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
};

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);

  return () => {
    listeners.delete(onChange);
  };
};

export const setTheme = (theme: Theme): void => {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(KEY, theme);

  listeners
    .forEach((listener) => {
      listener();
    });
};

export const useTheme = (): Theme => {
  return useSyncExternalStore(subscribe, readTheme);
};
