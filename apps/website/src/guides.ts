import { GettingStarted } from './pages/GettingStarted.tsx';
import { Theming } from './pages/Theming.tsx';

import type { ComponentType } from 'react';

export interface Guide {
  readonly slug: string;
  readonly title: string;
  readonly page: ComponentType;
}

export const guides: readonly Guide[] = [
  {
    slug: 'getting-started',
    title: 'Getting started',
    page: GettingStarted,
  },
  {
    slug: 'theming',
    title: 'Theming',
    page: Theming,
  },
];
