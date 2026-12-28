import { composeStories } from '@storybook/react-vite';
import { expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';

import * as stories from './Table.stories.tsx';

const {
  FrozenColumn,
  NestedRows,
  Sorting,
} = composeStories(stories);

// Past what a row's own entrance moves it.
const ROW_RISE_PX = 10;

it('carries its rows to their new places when it is sorted', async () => {
  await Sorting.run();
  await userEvent.click(page.getByRole('button', { name: /Turns/ }));

  await expect.poll(() => {
    const bodyRows = [...document.querySelectorAll<HTMLElement>('tbody > tr')];

    return bodyRows
      .some((row) => {
        return Math.abs(new DOMMatrix(getComputedStyle(row).transform).m42) > ROW_RISE_PX;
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

it('turns its twisty with the reading order, and still points down when open', async () => {
  await NestedRows.run({ globals: { direction: 'rtl' } });

  const open = document.querySelector('.ljd-table__twisty[aria-expanded="true"]');
  const glyph = open?.querySelector('svg');

  if (!open || !glyph) {
    throw new Error('The nested table drew no open twisty.');
  }

  expect(getComputedStyle(glyph).scale).toBe('-1 1');
  expect(getComputedStyle(open).rotate).toBe('-90deg');
});
