import {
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

  it('shows the hint of a row that opens a submenu', async () => {
    const user = userEvent.setup();
    const dated = [{
      value: 'date',
      label: 'Date',
      hint: 'Last 7 days',
      items: [{
        value: 'week',
        label: 'Last 7 days',
      }],
    }];

    render(
      <Menu
        items={dated}
        onSelect={vi.fn()}
        trigger="Filter"
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Filter' }));

    const row = screen.getByRole('menuitem', { name: /Date/ });

    expect(row.querySelector('.burni-option__hint')?.textContent).toBe('Last 7 days');
  });

  describe('a row in a submenu', () => {
    const nested = [{
      value: 'more',
      label: 'More',
      items: [
        {
          value: 'archive',
          label: 'Archive',
        },
        {
          value: 'pinned',
          label: 'Pinned',
          checked: false,
        },
        {
          value: 'move',
          label: 'Move',
          items: [{
            value: 'folder',
            label: 'Folder',
          }],
        },
      ],
    }];

    it('is reported when it is clicked, and closes the whole menu', async () => {
      const user = userEvent.setup();
      const onSelect = vi.fn();

      render(
        <Menu
          items={nested}
          onSelect={onSelect}
          trigger="Actions"
        />,
      );

      await user.click(screen.getByRole('button', { name: 'Actions' }));
      await user.click(screen.getByRole('menuitem', { name: 'More' }));
      const archiveRow = await screen.findByRole('menuitem', { name: 'Archive' });
      await user.click(archiveRow);

      expect(onSelect.mock.calls).toEqual([['archive']]);

      await waitFor(() => {
        const moreRow = screen.queryByRole('menuitem', { name: 'More' });
        expect(moreRow).toBeNull();
      });
    });

    it('is reported when it is chosen by keyboard', async () => {
      const user = userEvent.setup();
      const onSelect = vi.fn();

      render(
        <Menu
          items={nested}
          onSelect={onSelect}
          trigger="Actions"
        />,
      );

      await user.click(screen.getByRole('button', { name: 'Actions' }));
      await user.keyboard('{ArrowDown}{ArrowRight}');
      await screen.findByRole('menuitem', { name: 'Archive' });
      await user.keyboard('{Enter}');

      expect(onSelect.mock.calls).toEqual([['archive']]);
    });

    it('is reported from a submenu of a submenu', async () => {
      const user = userEvent.setup();
      const onSelect = vi.fn();

      render(
        <Menu
          items={nested}
          onSelect={onSelect}
          trigger="Actions"
        />,
      );

      await user.click(screen.getByRole('button', { name: 'Actions' }));
      await user.click(screen.getByRole('menuitem', { name: 'More' }));
      const moveRow = await screen.findByRole('menuitem', { name: 'Move' });
      await user.click(moveRow);
      const folderRow = await screen.findByRole('menuitem', { name: 'Folder' });
      await user.click(folderRow);

      expect(onSelect.mock.calls).toEqual([['folder']]);
    });

    it('is reported as a checkbox, and the menu stays open', async () => {
      const user = userEvent.setup();
      const onSelect = vi.fn();

      render(
        <Menu
          items={nested}
          onSelect={onSelect}
          trigger="Actions"
        />,
      );

      await user.click(screen.getByRole('button', { name: 'Actions' }));
      await user.click(screen.getByRole('menuitem', { name: 'More' }));
      const pinnedRow = await screen.findByRole('menuitemcheckbox', { name: 'Pinned' });
      await user.click(pinnedRow);

      expect(onSelect.mock.calls).toEqual([['pinned']]);
      const stillOpen = screen.getByRole('menuitemcheckbox', { name: 'Pinned' });
      expect(stillOpen).toBe(pinnedRow);
    });

    it('keeps the menu open when the menu is told to stay open', async () => {
      const user = userEvent.setup();
      const onSelect = vi.fn();

      render(
        <Menu
          items={nested}
          onSelect={onSelect}
          trigger="Actions"
          closeOnSelect={false}
        />,
      );

      await user.click(screen.getByRole('button', { name: 'Actions' }));
      await user.click(screen.getByRole('menuitem', { name: 'More' }));
      const archiveRow = await screen.findByRole('menuitem', { name: 'Archive' });
      await user.click(archiveRow);
      await user.click(screen.getByRole('menuitem', { name: 'Archive' }));

      expect(onSelect.mock.calls).toEqual([['archive'], ['archive']]);
    });

    it('goes round from its first row to its last when the menu loops', async () => {
      const user = userEvent.setup();

      render(
        <Menu
          items={nested}
          onSelect={vi.fn()}
          trigger="Actions"
          loopFocus
        />,
      );

      await user.click(screen.getByRole('button', { name: 'Actions' }));
      await user.keyboard('{ArrowDown}{ArrowRight}');
      const archiveRow = await screen.findByRole('menuitem', { name: 'Archive' });

      await waitFor(() => {
        expect(archiveRow.dataset.highlighted).toBe('');
      });

      await user.keyboard('{ArrowUp}');

      const moveRow = screen.getByRole('menuitem', { name: 'Move' });

      await waitFor(() => {
        expect(moveRow.dataset.highlighted).toBe('');
      });
    });
  });
});
