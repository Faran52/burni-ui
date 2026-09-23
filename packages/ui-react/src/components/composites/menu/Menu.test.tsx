import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Material } from '@primitives/material/Material.tsx';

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

    expect(screen.queryByRole('menuitem', { name: 'Open' })).toBeNull();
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
    expect(screen.queryByRole('menuitem', { name: 'Open' })).toBeNull();
  });

  it('marks a submenu row open while its submenu is', async () => {
    const user = userEvent.setup();

    render(
      <Menu
        items={[{
          value: 'share',
          label: 'Share',
          items: [{
            value: 'link',
            label: 'Copy link',
          }],
        }]}
        onSelect={vi.fn()}
        trigger="Actions"
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Actions' }));

    const row = screen.getByRole('menuitem', { name: 'Share' });
    const shut = row.className;

    await user.keyboard('{ArrowDown}{ArrowRight}');

    expect(row.getAttribute('aria-expanded')).toBe('true');
    expect(row.className).not.toBe(shut);
  });

  it('draws its group rule differently in the flat tier', async () => {
    const user = userEvent.setup();
    const grouped = (
      <Menu
        items={[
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
        ]}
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

    expect(await rule()).not.toBe(chrome);
  });
});
