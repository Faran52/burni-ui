import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  expectTypeOf,
  it,
  vi,
} from 'vitest';

import { Material } from '../../layout/material/Material.tsx';

import { TabsPanel } from './partials/TabsPanel.tsx';
import { Tabs, type TabsProps } from './Tabs.tsx';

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

const panels = items
  .map((item) => {
    return <TabsPanel key={item.value} value={item.value}>{item.label}</TabsPanel>;
  });

describe('Tabs', () => {
  it('asks for its panels, so the selected tab controls one that exists', () => {
    expectTypeOf<TabsProps>().toExtend<Required<Pick<TabsProps, 'children'>>>();

    render(
      <Tabs
        items={items}
        value="all"
        onValueChange={vi.fn()}
        label="Scope"
      >
        {panels}
      </Tabs>,
    );

    const controls = screen.getByRole('tab', { selected: true }).getAttribute('aria-controls');

    const panel = document.getElementById(controls ?? '');

    expect(panel).not.toBeNull();
  });

  it('names the strip, so two on one page are told apart', () => {
    render(
      <Tabs
        items={items}
        value="all"
        onValueChange={vi.fn()}
        label="Scope"
      >
        {panels}
      </Tabs>,
    );

    const scopeTablist = screen.getByRole('tablist', { name: 'Scope' });

    expect(scopeTablist).not.toBeNull();
  });

  it('moves selection with an arrow, because the role promises it', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Tabs
        items={items}
        value="all"
        onValueChange={onValueChange}
        label="Scope"
      >
        {panels}
      </Tabs>,
    );

    await user.click(screen.getByRole('tab', { name: 'All' }));
    await user.keyboard('{ArrowRight}');

    expect(onValueChange).toHaveBeenCalledWith('mine');
  });

  it('waits for a press when activation is manual', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Tabs
        items={items}
        value="all"
        onValueChange={onValueChange}
        label="Scope"
        activationMode="manual"
      >
        {panels}
      </Tabs>,
    );

    await user.click(screen.getByRole('tab', { name: 'All' }));
    await user.keyboard('{ArrowRight}');

    expect(onValueChange).not.toHaveBeenCalled();

    await user.keyboard('{Enter}');

    expect(onValueChange).toHaveBeenCalledWith('mine');
  });

  it('draws its marker as ink on paper in the flat tier', () => {
    const strip = (
      <Tabs
        items={items}
        value="all"
        onValueChange={vi.fn()}
        label="Scope"
      >
        {panels}
      </Tabs>
    );

    const marker = (): string | undefined => {
      return document.querySelector('[data-part="indicator"]')?.className;
    };

    const { rerender } = render(strip);
    const chrome = marker();

    rerender(<Material tier="flat">{strip}</Material>);

    const markerElement = marker();

    expect(markerElement).not.toBe(chrome);
  });

  it('stops at the last tab when it was told not to loop', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const items = [
      {
        value: 'all',
        label: 'All',
      },
      {
        value: 'mine',
        label: 'Mine',
      },
    ];

    render(
      <Tabs
        items={items}
        value="mine"
        onValueChange={onValueChange}
        label="Scope"
        loopFocus={false}
      >
        {null}
      </Tabs>,
    );

    await user.tab();
    await user.keyboard('{ArrowRight}');

    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('comes round to the first tab from the last, unless told not to', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Tabs
        items={items}
        value="shared"
        onValueChange={onValueChange}
        label="Scope"
      >
        {panels}
      </Tabs>,
    );

    await user.tab();
    await user.keyboard('{ArrowRight}');

    expect(onValueChange).toHaveBeenCalledWith('all');
  });
});
