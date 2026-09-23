import { composeStories } from '@storybook/react-vite';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import * as stories from './Select.stories.tsx';

const {
  Grouped,
  LongLabel,
  Playground,
  Virtualised,
  WithHint,
} = composeStories(stories);

// Not a rect: the list opens with a scale, and a rect would read it mid-flight.
const layoutWidth = (element: Element): number => {
  return element instanceof HTMLElement ? element.offsetWidth : 0;
};

const widths = async (): Promise<[number, number]> => {
  const trigger = page.getByRole('combobox');

  await userEvent.click(trigger);

  const list = await vi.waitFor(() => {
    return page.getByRole('listbox').element();
  });

  return [layoutWidth(trigger.element()), layoutWidth(list)];
};

describe('Select list', () => {
  it('grows past a short trigger to fit its options', async () => {
    await Grouped.run();

    const [trigger, list] = await widths();

    expect(list).toBeGreaterThan(trigger);
  });

  it('is never narrower than its trigger', async () => {
    await WithHint.run();

    const [trigger, list] = await widths();

    expect(list).toBeGreaterThanOrEqual(trigger);
  });

  it('draws a window of five thousand options, not all of them', async () => {
    await Virtualised.run();
    await userEvent.click(page.getByRole('combobox'));

    const drawn = await vi.waitFor(() => {
      const rows = page.getByRole('option').all().length;

      expect(rows).toBeGreaterThan(0);

      return rows;
    });

    expect(drawn).toBeLessThan(100);
  });
});

describe('Select trigger', () => {
  it('holds the width of its widest option whichever one is chosen', async () => {
    await Playground.run();
    const withLongest = layoutWidth(page.getByRole('combobox').element());

    await Grouped.run();
    const withShortest = layoutWidth(page.getByRole('combobox').element());

    expect(withShortest).toBe(withLongest);
  });

  it('stops at 16rem and cuts a longer label short', async () => {
    await LongLabel.run();

    const value = document.querySelector('.lnt-select__value');

    expect(layoutWidth(page.getByRole('combobox').element())).toBe(256);
    expect(value?.scrollWidth).toBeGreaterThan(value?.clientWidth ?? Infinity);
  });
});
