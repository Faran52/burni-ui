import { menuStyles as styles, part } from '@burni-ui/design';
import {
  act,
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

import { Menu, type MenuItem } from './Menu.tsx';

import type { ReactElement } from 'react';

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

const open = async (menu: ReactElement): Promise<ReturnType<typeof userEvent.setup>> => {
  const user = userEvent.setup();

  render(menu);
  await user.click(screen.getByRole('button', { name: 'Actions' }));

  return user;
};

const nextFrame = async (): Promise<void> => {
  await act(async () => {
    await new Promise((resolve) => {
      requestAnimationFrame(resolve);
    });
  });
};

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

  it('draws its group rule flat in the flat tier alone', async () => {
    const user = userEvent.setup();
    const flat = part('', styles.separatorFlat).className.split(' ');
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

    const wornFlat = async (): Promise<boolean> => {
      await user.click(screen.getByRole('button', { name: 'Actions' }));

      const { classList } = screen.getByRole('separator');

      return flat
        .every((name) => {
          return classList.contains(name);
        });
    };

    const { unmount } = render(grouped);
    const chrome = await wornFlat();

    unmount();
    render(<Material tier="flat">{grouped}</Material>);

    const inFlat = await wornFlat();

    expect(chrome).toBe(false);
    expect(inFlat).toBe(true);
  });

  it('goes to a row by its first letter', async () => {
    const user = await open(
      <Menu
        items={items}
        onSelect={vi.fn()}
        trigger="Actions"
      />,
    );

    await user.keyboard('d');

    const row = screen.getByRole('menuitem', { name: 'Delete' });

    await waitFor(() => {
      expect(row.dataset.highlighted).toBe('');
    });
  });

  it('stops at its first row', async () => {
    const user = await open(
      <Menu
        items={items}
        onSelect={vi.fn()}
        trigger="Actions"
      />,
    );

    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}{ArrowUp}');
    await nextFrame();

    const first = screen.getByRole('menuitem', { name: 'Open' });

    await waitFor(() => {
      expect(first.dataset.highlighted).toBe('');
    });
  });

  it('is placed by the window, which a page that scrolls inside a box does not move', async () => {
    await open(
      <Menu
        items={items}
        onSelect={vi.fn()}
        trigger="Actions"
      />,
    );

    const positioner = screen.getByRole('menu').closest<HTMLElement>('[data-part="positioner"]');

    expect(positioner?.style.position).toBe('fixed');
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

  describe('the rows of its panel', () => {
    const openRows = async (items: readonly MenuItem[]): Promise<ReturnType<typeof render>> => {
      const user = userEvent.setup();

      const view = render(
        <Menu
          items={items}
          onSelect={vi.fn()}
          trigger="Actions"
        />,
      );

      await user.click(screen.getByRole('button', { name: 'Actions' }));

      return view;
    };

    it('are a radio where only one may be chosen, which closes the menu', async () => {
      const user = userEvent.setup();

      await openRows([{
        value: 'small',
        label: 'Small',
        checked: false,
        exclusive: true,
      }]);

      await user.click(screen.getByRole('menuitemradio', { name: 'Small' }));

      await waitFor(() => {
        const small = screen.queryByRole('menuitemradio', { name: 'Small' });

        expect(small).toBeNull();
      });
    });

    it('show a tick where they are checked, and have none where they are a command', async () => {
      await openRows([
        {
          value: 'on',
          label: 'On',
          checked: true,
        },
        {
          value: 'off',
          label: 'Off',
          checked: false,
        },
        {
          value: 'go',
          label: 'Go',
        },
      ]);

      const ticks = [...document.querySelectorAll('.burni-option')]
        .map((row) => {
          const tick = row.querySelector<HTMLElement>('.burni-option__state');

          return tick === null ? 'none' : tick.hidden;
        });

      expect(ticks).toEqual([
        false,
        true,
        'none',
      ]);
    });

    it('open no submenu while they are disabled', async () => {
      await openRows([
        {
          value: 'share',
          label: 'Share',
          disabled: true,
          items: [{ value: 'link', label: 'Link' }],
        },
      ]);

      const share = screen.getByRole('menuitem', { name: 'Share' });

      const opens = share.hasAttribute('aria-haspopup');

      expect(opens).toBe(false);
    });

    it('all keep a second line when one of them has a detail, also one that comes later', async () => {
      const copy = {
        value: 'copy',
        label: 'Copy',
      };
      const plain = [copy];

      const details = (): readonly (string | null)[] => {
        const lines = document.querySelectorAll('.burni-option__detail');

        return Array.from(lines, (detail) => {
          return detail.textContent;
        });
      };

      const { rerender } = await openRows(plain);

      const before = details();

      expect(before).toEqual([]);

      const mixed = [copy, {
        value: 'move',
        label: 'Move',
        detail: 'To a folder',
      }];

      rerender(
        <Menu
          items={mixed}
          onSelect={vi.fn()}
          trigger="Actions"
        />,
      );

      const after = details();

      expect(after).toEqual(['\u00a0', 'To a folder']);
    });

    it('have a rule between two groups, and none above the first', async () => {
      await openRows([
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
      ]);

      const order = [...document.querySelectorAll('.burni-menu__separator, .burni-menu__label')]
        .map((element) => {
          return element.textContent;
        });

      expect(order).toEqual([
        'File',
        '',
        'Danger',
      ]);
    });

    it('stay in sight while the panel leaves', async () => {
      const user = userEvent.setup();

      await openRows([{
        value: 'open',
        label: 'Open',
      }]);

      await nextFrame();

      const fade = Object.assign(new Animation(), { animationName: 'fade' });

      vi.spyOn(fade, 'playState', 'get')
        .mockReturnValue('running');

      vi.spyOn(Element.prototype, 'getAnimations')
        .mockReturnValue([fade]);

      const panel = screen.getByRole('menu').closest<HTMLElement>('.burni-menu');

      panel?.style.setProperty('animation-name', 'fade');
      await user.keyboard('{Escape}');

      await waitFor(() => {
        const trigger = screen.getByRole('button', { name: 'Actions' });

        const expanded = trigger.getAttribute('aria-expanded');

        expect(expanded).toBe('false');
      });

      await nextFrame();

      const leaving = screen.getByRole('menuitem', { name: 'Open' });

      vi.restoreAllMocks();

      expect(panel?.contains(leaving)).toBe(true);
    });
  });
});
