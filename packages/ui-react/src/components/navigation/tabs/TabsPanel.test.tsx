import { render, screen } from '@testing-library/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { TabsPanel } from './partials/TabsPanel.tsx';
import { Tabs } from './Tabs.tsx';

const items = [{
  value: 'all',
  label: 'All',
}];

describe('TabsPanel', () => {
  it('is tied to the tab that shows it', () => {
    render(
      <Tabs
        items={items}
        value="all"
        onValueChange={vi.fn()}
        label="Scope"
      >
        <TabsPanel value="all">Everything</TabsPanel>
      </Tabs>,
    );

    const allTabpanel = screen.getByRole('tabpanel', { name: 'All' });

    expect(allTabpanel).not.toBeNull();
  });

  it('refuses to render outside the tabs that own it', () => {
    expect(() => {
      render(<TabsPanel value="all">Everything</TabsPanel>);
    }).toThrow('TabsPanel must be rendered inside a <Tabs>.');
  });
});
