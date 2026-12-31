import {
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { ContextMenu } from './ContextMenu.tsx';

const items = [
  {
    value: 'copy',
    label: 'Copy path',
  },
  {
    value: 'share',
    label: 'Share',
    items: [{
      value: 'link',
      label: 'Copy link',
    }],
  },
];

const openMenu = (): Element | null => {
  return document.querySelector('[role="menu"]');
};

describe('ContextMenu', () => {
  it('leaves nothing in the page until its area is right clicked', async () => {
    const onOpenChange = vi.fn();

    render(
      <ContextMenu
        items={items}
        onSelect={vi.fn()}
        onOpenChange={onOpenChange}
        label="Session actions"
      >
        Fix the login form
      </ContextMenu>,
    );

    const early = openMenu();

    expect(early).toBeNull();

    fireEvent.contextMenu(screen.getByText('Fix the login form'));

    const opened = await screen.findByRole('menu', { name: 'Session actions' });

    expect(opened).toBeDefined();
    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it('reports the row a reader chose and closes', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <ContextMenu
        items={items}
        onSelect={onSelect}
        label="Session actions"
      >
        Fix the login form
      </ContextMenu>,
    );

    fireEvent.contextMenu(screen.getByText('Fix the login form'));
    const row = await screen.findByRole('menuitem', { name: 'Copy path' });
    await user.click(row);

    expect(onSelect.mock.calls).toEqual([['copy']]);

    await waitFor(() => {
      const left = openMenu();

      expect(left).toBeNull();
    });
  });

  it('reports a row of a submenu', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <ContextMenu
        items={items}
        onSelect={onSelect}
        label="Session actions"
      >
        Fix the login form
      </ContextMenu>,
    );

    fireEvent.contextMenu(screen.getByText('Fix the login form'));
    const share = await screen.findByRole('menuitem', { name: 'Share' });
    await user.click(share);
    const link = await screen.findByRole('menuitem', { name: 'Copy link' });
    await user.click(link);

    expect(onSelect.mock.calls).toEqual([['link']]);
  });

  it('closes on Escape without choosing anything', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <ContextMenu
        items={items}
        onSelect={onSelect}
        label="Session actions"
      >
        Fix the login form
      </ContextMenu>,
    );

    fireEvent.contextMenu(screen.getByText('Fix the login form'));
    await screen.findByRole('menu', { name: 'Session actions' });
    await user.keyboard('{Escape}');

    await waitFor(() => {
      const left = openMenu();

      expect(left).toBeNull();
    });

    expect(onSelect).not.toHaveBeenCalled();
  });
});
