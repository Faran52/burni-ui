import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { TabsPanel } from '../../navigation/tabs/partials/TabsPanel.tsx';
import { Tabs } from '../../navigation/tabs/Tabs.tsx';

import { Material } from './Material.tsx';

import type { ReactElement } from 'react';

const items = [
  {
    value: 'all',
    label: 'All',
  },
  {
    value: 'mine',
    label: 'Mine',
  },
  {
    value: 'shared',
    label: 'Shared',
  },
];

const renderTabs = (onValueChange: (value: string) => void): ReactElement => {
  return (
    <Tabs
      items={items}
      value="all"
      onValueChange={onValueChange}
      label="Scope"
    >
      {items
        .map((item) => {
          return <TabsPanel key={item.value} value={item.value}>{item.label}</TabsPanel>;
        })}
    </Tabs>
  );
};

describe('Material', () => {
  it('hands its direction to every machine, so arrows follow the reading order', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(<Material dir="rtl">{renderTabs(onValueChange)}</Material>);
    await user.click(screen.getByRole('tab', { name: 'All' }));
    await user.keyboard('{ArrowLeft}');

    expect(onValueChange).toHaveBeenCalledWith('mine');
  });

  it('keeps its parent\'s direction when nested without one', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(<Material dir="rtl"><Material tier="flat">{renderTabs(onValueChange)}</Material></Material>);
    await user.click(screen.getByRole('tab', { name: 'All' }));
    await user.keyboard('{ArrowLeft}');

    expect(onValueChange).toHaveBeenCalledWith('mine');
  });
});
