import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Material } from '../../layout/material/Material.tsx';

import { Menu } from './Menu.tsx';

const items = [
  {
    value: 'open',
    label: 'Open',
  },
  {
    value: 'delete',
    label: 'Delete',
    intent: 'destructive' as const,
  },
];

describe('Menu', () => {
  it('keeps its panel shut until the trigger is pressed', () => {
    render(
      <Menu
        items={items}
        onSelect={vi.fn()}
        trigger="Actions"
      />,
    );

    const openMenuitem = screen.queryByRole('menuitem', { name: 'Open' });

    expect(openMenuitem).toBeNull();
  });

  it('reports the row a reader chose', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <Menu
        items={items}
        onSelect={onSelect}
        trigger="Actions"
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Actions' }));
    await user.click(screen.getByRole('menuitem', { name: 'Open' }));

    expect(onSelect).toHaveBeenCalledWith('open');
  });

  it('closes on Escape without choosing anything', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();

    render(
      <Menu
        items={items}
        onSelect={onSelect}
        trigger="Actions"
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Actions' }));
    await user.keyboard('{Escape}');

    expect(onSelect).not.toHaveBeenCalled();

    const openMenuitem = screen.queryByRole('menuitem', { name: 'Open' });

    expect(openMenuitem).toBeNull();
  });

  it('marks a submenu row open while its submenu is', async () => {
    const user = userEvent.setup();

    const menuItems = [{
      value: 'share',
      label: 'Share',
      items: [{
        value: 'link',
        label: 'Copy link',
      }],
    }];

    render(
      <Menu
        items={menuItems}
        onSelect={vi.fn()}
        trigger="Actions"
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Actions' }));

    const row = screen.getByRole('menuitem', { name: 'Share' });
    const shut = row.className;

    await user.keyboard('{ArrowDown}');

    await vi.waitFor(() => {
      expect(row.dataset.highlighted).toBe('');
    });

    await user.keyboard('{ArrowRight}');

    const rowExpanded = row.getAttribute('aria-expanded');

    expect(rowExpanded).toBe('true');
    expect(row.className).not.toBe(shut);
  });

  it('draws its group rule differently in the flat tier', async () => {
    const user = userEvent.setup();
    const menuItems = [
      {
        value: 'open',
        label: 'Open',
        group: 'File',
      },
      {
        value: 'delete',
        label: 'Delete',
        group: 'Danger',
      },
    ];
    const grouped = (
      <Menu
        items={menuItems}
        onSelect={vi.fn()}
        trigger="Actions"
      />
    );

    const rule = async (): Promise<string> => {
      await user.click(screen.getByRole('button', { name: 'Actions' }));

      return screen.getByRole('separator').className;
    };

    const { unmount } = render(grouped);
    const chrome = await rule();

    unmount();
    render(<Material tier="flat">{grouped}</Material>);

    const menuRule = await rule();

    expect(menuRule).not.toBe(chrome);
  });

  it('stays open after a choice when told to, and says when it opens', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const items = [
      {
        value: 'rename',
        label: 'Rename',
      },
    ];

    render(
      <Menu
        items={items}
        onSelect={vi.fn()}
        trigger="Actions"
        closeOnSelect={false}
        onOpenChange={onOpenChange}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Actions' }));

    const rename = await screen.findByRole('menuitem', { name: 'Rename' });

    await user.click(rename);

    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(true);
  });
});
