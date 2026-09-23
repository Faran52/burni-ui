import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { TabsPanel } from '@primitives/tabs/partials/TabsPanel.tsx';
import { Tabs } from '@primitives/tabs/Tabs.tsx';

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

const renderTabs = (onChange: (value: string) => void): ReactElement => {
  return (
    <Tabs
      items={items}
      value="all"
      onChange={onChange}
      label="Scope"
    >
      {items.map((item) => {
        return <TabsPanel key={item.value} value={item.value}>{item.label}</TabsPanel>;
      })}
    </Tabs>
  );
};

describe('Material', () => {
  it('hands its direction to every machine, so arrows follow the reading order', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<Material dir="rtl">{renderTabs(onChange)}</Material>);
    await user.click(screen.getByRole('tab', { name: 'All' }));
    await user.keyboard('{ArrowLeft}');

    expect(onChange).toHaveBeenCalledWith('mine');
  });

  it('keeps its parent\'s direction when nested without one', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<Material dir="rtl"><Material tier="flat">{renderTabs(onChange)}</Material></Material>);
    await user.click(screen.getByRole('tab', { name: 'All' }));
    await user.keyboard('{ArrowLeft}');

    expect(onChange).toHaveBeenCalledWith('mine');
  });
});
