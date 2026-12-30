import { composeStories } from '@storybook/react-vite';
import {
  describe,
  expect,
  it,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import * as stories from './Listbox.stories.tsx';

const { Playground } = composeStories(stories);

const bar = (name: string): string => {
  const barStyle = getComputedStyle(page.getByRole('option', { name }).element(), '::before');

  return barStyle.backgroundColor;
};

const NONE = 'rgba(0, 0, 0, 0)';

describe('Listbox rows', () => {
  it('marks the chosen row with a bar, the row under the pointer with a quieter one, and no other', async () => {
    await Playground.run();
    await userEvent.hover(page.getByRole('option', { name: /Opus/ }));

    const chosen = bar('Sonnet The everyday one');
    const lit = bar('Opus The deep one');

    expect(chosen).not.toBe(NONE);
    expect(lit).not.toBe(NONE);
    expect(lit).not.toBe(chosen);

    const haikuBar = bar('Haiku The fast one');

    expect(haikuBar).toBe(NONE);
  });
});
