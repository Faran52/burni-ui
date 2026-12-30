import { composeStories } from '@storybook/react-vite';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import * as stories from './Menu.stories.tsx';

const { Scrolling } = composeStories(stories);

describe('Menu', () => {
  it('stops at 24rem and scrolls to the row the keyboard reaches', async () => {
    await Scrolling.run();
    await userEvent.click(page.getByRole('button', { name: 'Move to' }));

    const menu = await vi.waitFor(() => {
      return page.getByRole('menu').element();
    });

    expect(menu instanceof HTMLElement ? menu.offsetHeight : 0).toBe(384);

    await userEvent.keyboard('{End}');

    const last = page.getByRole('menuitem', { name: 'Project 24' }).element();

    await vi.waitFor(() => {
      expect(last instanceof HTMLElement && menu instanceof HTMLElement
        && last.offsetTop + last.offsetHeight <= menu.scrollTop + menu.clientHeight).toBe(true);
    });
  });
});
