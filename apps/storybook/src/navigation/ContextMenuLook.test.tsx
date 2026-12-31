import { ContextMenu, type MenuItem } from '@burni-ui/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import { createStage } from '../utils/lookUtils.ts';

const ITEMS: readonly MenuItem[] = [
  {
    value: 'copy',
    label: 'Copy path',
  },
  {
    value: 'rename',
    label: 'Rename',
  },
];

const AREA = {
  width: 400,
  height: 200,
};

const openMenu = (): Element | null => {
  return document.querySelector('[role="menu"]');
};

describe('ContextMenu', () => {
  const stage = createStage();

  it('opens at the pointer, takes the focus and gives it back', async () => {
    const onSelect = vi.fn();

    await stage.draw(
      <ContextMenu
        items={ITEMS}
        onSelect={onSelect}
        label="Session actions"
      >
        <button type="button" style={AREA}>Fix the login form</button>
      </ContextMenu>,
    );

    const area = page.getByRole('button', { name: 'Fix the login form' });
    const button = area.element();
    const box = button.getBoundingClientRect();
    const position = {
      x: 120,
      y: 60,
    };

    await userEvent.tab();

    expect(document.activeElement).toBe(button);

    await area.click({
      button: 'right',
      position,
    });

    await vi.waitFor(() => {
      const surface = page.getByRole('menu', { name: 'Session actions' }).element();
      const at = surface.getBoundingClientRect();
      const across = Math.abs(at.left - (box.left + position.x));
      const down = Math.abs(at.top - (box.top + position.y));
      const holdsFocus = surface.contains(document.activeElement);

      expect(across).toBeLessThan(8);
      expect(down).toBeLessThan(8);
      expect(holdsFocus).toBe(true);
    });

    await userEvent.keyboard('{ArrowDown}{Enter}');

    await vi.waitFor(() => {
      const left = openMenu();

      expect(onSelect.mock.calls).toEqual([['copy']]);
      expect(left).toBeNull();
      expect(document.activeElement).toBe(button);
    });
  });
});
