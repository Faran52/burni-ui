import { composeStories } from '@storybook/react-vite';
import { expect, it } from 'vitest';

import * as stories from './ScrollArea.stories.tsx';

const { NothingToScroll, Playground } = composeStories(stories);

const viewportTabIndex = (): string | null | undefined => {
  return document.querySelector('[data-scope="scroll-area"][data-part="viewport"]')?.getAttribute('tabindex');
};

it('takes focus when it scrolls on one axis, and not when nothing scrolls', async () => {
  await Playground.run();

  await expect.poll(() => {
    const viewport = document.querySelector('[data-scope="scroll-area"][data-part="viewport"]');

    return viewport?.hasAttribute('data-overflow-y') === true && !viewport.hasAttribute('data-overflow-x');
  }).toBe(true);

  const tabIndex = viewportTabIndex();

  expect(tabIndex).toBe('0');

  await NothingToScroll.run();

  await expect.poll(viewportTabIndex).toBeNull();
});
