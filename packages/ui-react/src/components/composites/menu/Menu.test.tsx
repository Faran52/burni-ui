import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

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
});
