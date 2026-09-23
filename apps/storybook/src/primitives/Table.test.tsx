import { composeStories } from '@storybook/react-vite';
import { expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import * as stories from './Table.stories.tsx';

const { FrozenColumn, Sorting } = composeStories(stories);

it('carries its rows to their new places when it is sorted', async () => {
  await Sorting.run();
  await userEvent.click(page.getByRole('button', { name: /Turns/ }));

  await expect.poll(() => {
    return [...document.querySelectorAll<HTMLElement>('tbody > tr')].some((row) => {
      return row.style.transform !== '' && row.style.transform !== 'none';
    });
  }, { interval: 16 }).toBe(true);
});

it('says it has scrolled, which lifts the head off the rows', async () => {
  await FrozenColumn.run();

  const scroller = page.getByRole('table').element().parentElement;

  if (scroller === null) {
    throw new Error('The bounded table has no scroller.');
  }

  await userEvent.wheel(scroller, { direction: 'down' });

  await expect.poll(() => {
    return scroller.hasAttribute('data-scrolled-y');
  }).toBe(true);
});
