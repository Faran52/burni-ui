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

const layoutHeight = (element: Element): number => {
  return element instanceof HTMLElement ? element.offsetHeight : 0;
};

const widths = async (): Promise<[number, number]> => {
  const trigger = page.getByRole('combobox');

  await userEvent.click(trigger);

  const list = await vi.waitFor(() => {
    return page.getByRole('listbox').element();
  });

  const triggerWidth = layoutWidth(trigger.element());
  const pair: [number, number] = [triggerWidth, layoutWidth(list)];

  return pair;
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
    let most = 0;

    const watcher = new MutationObserver(() => {
      const rows = document.querySelectorAll('[role="option"]').length;

      most = Math.max(most, rows);
    });

    watcher.observe(document.body, {
      childList: true,
      subtree: true,
    });

    await Virtualised.run();
    await userEvent.click(page.getByRole('combobox'));

    const drawn = await vi.waitFor(() => {
      const rows = page.getByRole('option').all().length;

      expect(rows).toBeGreaterThan(0);

      return rows;
    });

    watcher.disconnect();

    expect(drawn).toBeLessThan(100);
    // Closed, opening or open: drawing them all even once stalls the page.
    expect(most).toBeLessThan(100);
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

  it('stops at 14rem and cuts a longer label short', async () => {
    await LongLabel.run();

    const value = document.querySelector('.burni-select__value');

    const comboboxWidth = layoutWidth(page.getByRole('combobox').element());

    expect(comboboxWidth).toBe(224);
    expect(value?.scrollWidth).toBeGreaterThan(value?.clientWidth ?? Infinity);
  });
});

describe('Select list rows', () => {
  const open = async (): Promise<Element> => {
    await LongLabel.run();
    await userEvent.click(page.getByRole('combobox'));

    return vi.waitFor(() => {
      return page.getByRole('listbox').element();
    });
  };

  // Layout offsets, not rects: the panel opens with a scale.
  const inView = (list: Element, row: Element): boolean => {
    return list instanceof HTMLElement && row instanceof HTMLElement
      && row.offsetTop >= list.scrollTop && row.offsetTop + row.offsetHeight <= list.scrollTop + list.clientHeight;
  };

  it('opens on the chosen row', async () => {
    const list = await open();
    const chosen = page.getByRole('option', { selected: true }).element();

    await vi.waitFor(() => {
      const isChosenInView = inView(list, chosen);

      expect(isChosenInView).toBe(true);
    });
  });

  it('keeps one height for rows with a detail line and rows without one', async () => {
    await open();

    const heights = page.getByRole('option')
      .elements()
      .map(layoutHeight);

    expect(new Set(heights).size).toBe(1);
  });

  it('cuts a long label to one line and shows the whole of it beside the row', async () => {
    await open();

    const tooltip = await vi.waitFor(() => {
      return page.getByRole('tooltip').element();
    });

    expect(tooltip.textContent).toBe('A self-hosted agent behind the corporate proxy in the Frankfurt region');
  });

  it('stops at 20rem', async () => {
    const list = await open();

    const listboxWidth = layoutWidth(list.closest('.burni-listbox') ?? list);

    expect(listboxWidth).toBe(320);
  });

  it('scrolls its rows inside the panel, so the rim stays where the panel is', async () => {
    const list = await open();
    const panel = list.closest('.burni-listbox');

    await vi.waitFor(() => {
      expect(list.scrollTop).toBeGreaterThan(0);
    });

    expect(panel?.scrollTop).toBe(0);
  });
});
