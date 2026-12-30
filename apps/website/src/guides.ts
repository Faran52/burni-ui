import { Accessibility } from './pages/Accessibility.tsx';
import { Forms } from './pages/Forms.tsx';
import { GettingStarted } from './pages/GettingStarted.tsx';
import { Theming } from './pages/Theming.tsx';

import type { ComponentType } from 'react';

export interface Guide {
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  // The headings of its page, in order.
  readonly sections: readonly string[];
  readonly page: ComponentType;
}

export const guides: readonly Guide[] = [
  {
    slug: 'getting-started',
    title: 'Getting started',
    summary: 'Install three packages, load two stylesheets and wrap the app once.',
    sections: [
      'Install',
      'Set up the app',
      'Style the page',
      'Use a field',
      'Server rendering',
      'Next',
    ],
    page: GettingStarted,
  },
  {
    slug: 'theming',
    title: 'Theming',
    summary: 'Every colour, radius and shadow is a CSS custom property. Redeclare one to change it.',
    sections: [
      'Change the accent',
      'Light or dark',
      'Glass or flat',
      'Comfort settings',
      'Colours',
      'Shape',
      'What not to touch',
    ],
    page: Theming,
  },
  {
    slug: 'forms',
    title: 'Forms',
    summary: 'Labels, hints and errors, what a field contains, and how a form is sent.',
    sections: [
      'Labels and errors',
      'Hold the value',
      'Send a form',
      'Bring your own control',
      'Group fields',
    ],
    page: Forms,
  },
  {
    slug: 'accessibility',
    title: 'Accessibility',
    summary: 'What the kit takes care of, what is left to you, and which browsers it is tested in.',
    sections: [
      'What the kit does',
      'What is left to you',
      'System settings',
      'Text on glass',
      'Right to left',
      'Browsers',
    ],
    page: Accessibility,
  },
];
