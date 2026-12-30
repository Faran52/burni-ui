import type { ComponentType } from 'react';

const MODULES = import.meta.glob<Readonly<Record<string, ComponentType>>>('../demos/*.tsx', { eager: true });

export const demoOf = (slug: string, name = ''): ComponentType | undefined => {
  return MODULES[`../demos/${slug}.tsx`]?.[name];
};
