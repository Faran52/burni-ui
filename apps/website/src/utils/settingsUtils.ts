import { useSyncExternalStore } from 'react';

import type { MaterialTier } from '@burni-ui/react';

export type Theme = 'dark' | 'light';

export interface Settings {
  readonly theme: Theme;
  readonly tier: MaterialTier;
  // From 0, tinted, to 1, clear.
  readonly clear: number;
  readonly refraction: boolean;
  // Where the accent stands on the colour wheel, or null for the kit's own.
  readonly hue: number | null;
}

const KEY = 'burni-ui-settings';
const listeners = new Set<() => void>();

export const DEFAULTS: Settings = {
  theme: 'dark',
  tier: 'chrome',
  clear: 0.5,
  refraction: true,
  hue: null,
};

const readSaved = (): Settings => {
  const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}');
  const read = Object.assign({}, DEFAULTS, saved);

  return read;
};

let settings = readSaved();

// One lightness all the way round, so white reads on every hue.
export const accentOf = (hue: number): string => {
  return `oklch(.52 .15 ${String(hue)})`;
};

const apply = (): void => {
  const { dataset, style } = document.documentElement;

  dataset.theme = settings.theme;
  style.setProperty('--glass-clear', String(settings.clear));

  if (settings.hue === null) {
    style.removeProperty('--primary');
  }
  else {
    style.setProperty('--primary', accentOf(settings.hue));
  }
};

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);

  return () => {
    listeners.delete(onChange);
  };
};

export const change = (next: Partial<Settings>): void => {
  settings = {
    ...settings,
    ...next,
  };

  apply();
  localStorage.setItem(KEY, JSON.stringify(settings));

  listeners
    .forEach((listener) => {
      listener();
    });
};

// One at a time, so a page that reads the tier is not drawn again while the glass is being cleared.
export const useSetting = <Name extends keyof Settings>(name: Name): Settings[Name] => {
  return useSyncExternalStore(subscribe, () => {
    return settings[name];
  });
};

apply();
