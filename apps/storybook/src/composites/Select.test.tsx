import { composeStories } from '@storybook/react-vite';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import * as stories from './Select.stories.tsx';

const { Grouped, WithHint } = composeStories(stories);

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

describe('Select list width', () => {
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
});
