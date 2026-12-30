import {
  Material,
  Tabs,
  TabsPanel,
  type TabsProps,
} from '@burni-ui/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const LIST = '.burni-tabs__list';
const MARKER = '.burni-tabs__indicator';
const PANEL = '.burni-tabs__panel:not([hidden])';
const TRIGGER = '.burni-tabs__trigger';

const items = [
  {
    value: 'all',
    label: 'All',
    icon: <i>*</i>,
  },
  {
    value: 'mine',
    label: 'Mine',
  },
  {
    value: 'shared',
    label: 'Shared',
    disabled: true,
  },
];

const draw = async (props: Partial<TabsProps> = {}): Promise<void> => {
  await stage.draw(
    <Tabs
      items={items}
      value="all"
      onValueChange={vi.fn()}
      label="Scope"
      {...props}
    >
      <TabsPanel value="all">Everything</TabsPanel>
      <TabsPanel value="mine">Yours</TabsPanel>
    </Tabs>,
  );
};

const rectOf = (selector: string): DOMRect => {
  return one(selector).getBoundingClientRect();
};

// How far the marker is from lying exactly on a tab, once the machine has measured it.
const missBy = (index: number): number => {
  const [marker] = all(MARKER);
  const trigger = all(TRIGGER)[index];

  if (marker === undefined || trigger === undefined) {
    throw new Error('There is no marker, or no such tab.');
  }

  const drawn = marker.getBoundingClientRect();
  const wanted = trigger.getBoundingClientRect();
  const misses = [
    drawn.x - wanted.x,
    drawn.y - wanted.y,
    drawn.width - wanted.width,
    drawn.height - wanted.height,
  ]
    .map((miss) => {
      return Math.abs(miss);
    });

  return Math.max(...misses);
};

describe('Tabs', () => {
  it('lays the strip over its panel, or beside it, and the panel takes what is left', async () => {
    await draw({ className: 'mine' });

    const mine = all('.mine');
    const over = rectOf(PANEL);
    const { bottom } = rectOf(LIST);

    await draw({ orientation: 'vertical' });

    const beside = rectOf(PANEL);
    const { right, top } = rectOf(LIST);

    expect(mine).toHaveLength(1);
    expect(over.top - bottom).toBe(10);
    expect(over.width).toBe(600);
    expect(beside.left - right).toBeCloseTo(10);
    expect(beside.top).toBe(top);
    expect(beside.right).toBeCloseTo(over.right);
  });

  it.each(['horizontal', 'vertical'] as const)('lies its marker on the chosen tab, %s', async (orientation) => {
    await draw({ orientation });

    await expect.poll(() => {
      return missBy(0);
    }).toBeLessThan(1);

    await draw({
      orientation,
      value: 'mine',
    });

    await expect.poll(() => {
      return missBy(1);
    }).toBeLessThan(1);
  });

  it('tells the chosen tab, an open one and a disabled one apart', async () => {
    await draw();

    stage.host().style.color = 'var(--foreground)';

    const { color: strongest } = getComputedStyle(stage.host());
    const colors = styles(TRIGGER, 'color');
    const cursors = styles(TRIGGER, 'cursor');
    const distinct = new Set(colors);

    expect(distinct.size).toBe(3);
    expect(colors[0]).toBe(strongest);

    expect(cursors).toEqual([
      'default',
      'default',
      'not-allowed',
    ]);
  });

  it('raises its marker, except on flat', async () => {
    await draw();

    const [raised] = styles(MARKER, 'box-shadow');

    await stage.draw(
      <Material key="flat" tier="flat">
        <Tabs
          items={items}
          value="all"
          onValueChange={vi.fn()}
          label="Scope"
        >
          {null}
        </Tabs>
      </Material>,
    );

    const [flat] = styles(MARKER, 'box-shadow');

    expect(raised).not.toBe('none');
    expect(flat).toBe('none');
  });

  it('draws the names, or the icons alone', async () => {
    await draw();

    const [{ offsetWidth: drawn } = { offsetWidth: 0 }] = all('.burni-tabs__label');

    await draw({ iconOnly: true });

    const [{ offsetWidth: hidden } = { offsetWidth: 0 }] = all('.burni-tabs__label');

    expect(drawn).toBeGreaterThan(1);
    expect(hidden).toBe(1);
  });

  it('rings the tab and then the panel as the keyboard reaches them', async () => {
    await draw();

    const before = [...styles(TRIGGER, 'outline-style'), ...styles(PANEL, 'outline-style')];

    await userEvent.tab();

    await still(TRIGGER);

    const [tab] = styles(TRIGGER, 'outline');

    await userEvent.tab();

    await still(PANEL);

    const [panel] = styles(PANEL, 'outline');

    expect(before).toEqual([
      'none',
      'none',
      'none',
      'none',
    ]);

    expect(tab).toContain('2px');
    expect(panel).toBe(tab);
  });
});
