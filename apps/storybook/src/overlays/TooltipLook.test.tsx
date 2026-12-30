import {
  Material,
  Tooltip,
  type TooltipProps,
} from '@burni-ui/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';
import {
  cdp,
  page,
  userEvent,
} from 'vitest/browser';

import { slowLeaving } from '../utils/holdUtils.ts';
import {
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

import type {} from '@vitest/browser-playwright';
import type { CSSProperties } from 'react';

type Side = 'top' | 'right' | 'bottom' | 'left';

const stage = createStage();

const TIP = '.burni-tooltip';
const TRIGGER = '.burni-button';
const ARROW = `${TIP} [data-part="arrow"]`;
const ROOM: CSSProperties = {
  position: 'fixed',
  top: '200px',
  left: '300px',
};

const SIDES: readonly Side[] = [
  'top',
  'right',
  'bottom',
  'left',
];

const PLACED = SIDES
  .flatMap((side) => {
    const both = [[side, 'ltr'], [side, 'rtl']] as const;

    return both;
  });

const box = (selector: string): DOMRect => {
  return one(selector).getBoundingClientRect();
};

const setMotion = async (value: 'reduce' | ''): Promise<void> => {
  const features = [
    {
      name: 'prefers-reduced-motion',
      value,
    },
  ];

  await cdp().send('Emulation.setEmulatedMedia', { features });
};

const shown = (): string | undefined => {
  return styles(TIP, 'display')[0];
};

const placement = (): string | undefined => {
  return one(TIP).dataset.placement;
};

const settled = async (): Promise<void> => {
  await expect.poll(() => {
    // Until it is placed, it waits above the view.
    return box(TIP).bottom > 0 && one(TIP).getAnimations().length === 0;
  }).toBe(true);
};

const draw = async (
  props: Partial<TooltipProps> = {},
  where: CSSProperties = ROOM,
  dir: 'ltr' | 'rtl' = 'ltr',
): Promise<void> => {
  await stage.draw(
    <Material dir={dir}>
      <div style={where}>
        <Tooltip
          trigger="Delete run"
          content="Cannot be undone"
          openDelay={0}
          closeDelay={0}
          {...props}
        />
      </div>
    </Material>,
  );
};

// How far the tooltip stands off each side of its trigger.
const gaps = (): Readonly<Record<Side, number>> => {
  const tip = box(TIP);
  const trigger = box(TRIGGER);

  const distances = {
    top: trigger.top - tip.bottom,
    right: tip.left - trigger.right,
    bottom: tip.top - trigger.bottom,
    left: trigger.left - tip.right,
  };

  return distances;
};

// The middle of the arrow, off the middle of the trigger and off the tooltip's edge that faces it.
const aim = (side: Side): readonly number[] => {
  const arrow = box(ARROW);
  const tip = box(TIP);
  const trigger = box(TRIGGER);
  const across = (arrow.left + arrow.right - trigger.left - trigger.right) / 2;
  const down = (arrow.top + arrow.bottom - trigger.top - trigger.bottom) / 2;

  const edges = {
    top: arrow.top + 4 - tip.bottom,
    right: arrow.left + 4 - tip.left,
    bottom: arrow.top + 4 - tip.top,
    left: arrow.left + 4 - tip.right,
  };
  const along = side === 'top' || side === 'bottom' ? across : down;

  const off = [Math.abs(along), Math.abs(edges[side])];

  return off;
};

beforeEach(async () => {
  await page.viewport(900, 500);
  await userEvent.unhover(document.body);
});

afterEach(async () => {
  await setMotion('');
});

describe('where a tooltip stands', () => {
  it.each(PLACED)('stands at the %s, its arrow on the trigger, %s', async (side, dir) => {
    await draw({
      placement: side,
      defaultOpen: true,
    }, ROOM, dir);

    await settled();

    const { [side]: gap } = gaps();
    const [along = 9, edge = 9] = aim(side);
    const [origin = ''] = styles(TIP, 'transform-origin');
    const [x = 0, y = 0] = origin
      .split(' ')
      .map(Number.parseFloat);
    const tip = box(TIP);
    const trigger = box(TRIGGER);

    const grownFrom = {
      x: tip.left + x,
      y: tip.top + y,
    };

    expect(gap).toBeCloseTo(12, 0);
    expect(along).toBeLessThanOrEqual(1);
    expect(edge).toBeLessThanOrEqual(1);
    // It grows out of the trigger's near edge, not out of its own middle.
    expect(grownFrom.x).toBeGreaterThanOrEqual(trigger.left - 1);
    expect(grownFrom.x).toBeLessThanOrEqual(trigger.right + 1);
    expect(grownFrom.y).toBeGreaterThanOrEqual(trigger.top - 1);
    expect(grownFrom.y).toBeLessThanOrEqual(trigger.bottom + 1);
  });

  it('lines its start up with the start of the trigger, in either direction', async () => {
    const start = {
      placement: 'top-start',
      defaultOpen: true,
    } as const;

    await draw(start);
    await settled();

    const left = box(TIP).left - box(TRIGGER).left;

    await stage.draw(null);
    await draw(start, ROOM, 'rtl');
    await settled();

    const right = box(TIP).right - box(TRIGGER).right;

    expect(left).toBeCloseTo(0, 0);
    expect(right).toBeCloseTo(0, 0);
  });

  it.each([
    [
      'top',
      'bottom',
      { top: '4px', left: '300px' },
    ],
    [
      'bottom',
      'top',
      { bottom: '4px', left: '300px' },
    ],
    [
      'left',
      'right',
      { top: '200px', left: '4px' },
    ],
    [
      'right',
      'left',
      { top: '200px', right: '4px' },
    ],
  ] as const)('turns from the %s to the %s where there is no room, arrow and all', async (side, other, corner) => {
    await draw({
      placement: side,
      defaultOpen: true,
    }, {
      position: 'fixed',
      ...corner,
    });

    await settled();

    const turned = placement();
    const { [other]: gap } = gaps();
    const [along = 9, edge = 9] = aim(other);

    expect(turned).toBe(other);
    expect(gap).toBeCloseTo(12, 0);
    expect(along).toBeLessThanOrEqual(1);
    expect(edge).toBeLessThanOrEqual(1);
  });

  it('keeps a long word inside it, and itself inside a narrow view', async () => {
    await page.viewport(240, 500);

    await draw({
      content: 'a'.repeat(120),
      defaultOpen: true,
    }, {
      position: 'fixed',
      top: '200px',
      left: '60px',
    });

    await settled();

    const { clientWidth, scrollWidth } = one(TIP);
    const { left, right } = box(TIP);

    expect(scrollWidth).toBe(clientWidth);
    expect(left).toBeGreaterThanOrEqual(8);
    expect(right).toBeLessThanOrEqual(232);
  });
});

describe('how a tooltip comes and goes', () => {
  it('grows in and fades out where it stood', async () => {
    slowLeaving();
    await draw();
    await userEvent.hover(one(TRIGGER));
    await expect.poll(shown).toBe('block');

    const [arriving] = one(TIP).getAnimations();

    arriving?.pause();

    if (arriving !== undefined) {
      arriving.currentTime = 0;
    }

    const small = styles(TIP, 'scale');

    arriving?.finish();
    await settled();

    const { top } = box(TIP);

    await userEvent.unhover(one(TRIGGER));

    await expect.poll(() => {
      return one(TIP).getAnimations().length;
    }).toBe(1);

    const [leaving] = one(TIP).getAnimations();
    const duration = Number(leaving?.effect?.getComputedTiming().duration);

    leaving?.pause();

    if (leaving !== undefined) {
      leaving.currentTime = duration / 2;
    }

    const opacity = Number(styles(TIP, 'opacity')[0]);
    const moved = Math.abs(box(TIP).top - top);

    leaving?.finish();

    expect(small).toEqual(['0.96']);
    expect(opacity).toBeGreaterThan(0);
    expect(opacity).toBeLessThan(1);
    expect(moved).toBeLessThan(3);
    await expect.poll(shown).toBe('none');
  });

  it('comes and goes at once for reduced motion', async () => {
    await setMotion('reduce');
    await draw();
    await userEvent.hover(one(TRIGGER));
    await expect.poll(shown).toBe('block');

    const names = styles(TIP, 'animation-name');
    const scales = styles(TIP, 'scale');
    const left: string[] = [];

    const watch = new MutationObserver(() => {
      left.push(styles(TIP, 'animation-name').join());
    });

    watch.observe(one(TIP), { attributes: true });
    await userEvent.unhover(one(TRIGGER));
    await expect.poll(shown).toBe('none');
    watch.disconnect();

    const still = left
      .every((name) => {
        return name === 'none';
      });

    expect(names).toEqual(['none']);
    expect(scales).toEqual(['none']);
    expect(left.length).toBeGreaterThan(0);
    expect(still).toBe(true);
  });

  it('comes to the keyboard, and stays while the pointer is on one that can be used', async () => {
    await draw({
      interactive: true,
      closeDelay: 150,
    });

    await userEvent.tab();
    await expect.poll(shown).toBe('block');
    await userEvent.keyboard('{Escape}');
    await expect.poll(shown).toBe('none');
    await userEvent.hover(one(TRIGGER));
    await settled();
    await userEvent.hover(one(TIP));

    // Past the delay that would have closed it.
    await new Promise((resolve) => {
      setTimeout(resolve, 400);
    });

    const stayed = shown();

    expect(stayed).toBe('block');

    await userEvent.unhover(one(TIP));
    await expect.poll(shown).toBe('none');
  });

  it('is glass with a glass arrow, and opaque on a flat surface', async () => {
    await draw({ defaultOpen: true });

    const tip = `${TIP} .burni-popup__arrow-tip`;
    const [glass] = styles(tip, 'backdrop-filter');

    await stage.draw(
      <Material key="flat" tier="flat">
        <Tooltip
          trigger="Delete run"
          content="Gone"
          defaultOpen
        />
      </Material>,
    );

    const flat = styles(`${TIP}, ${tip}`, 'backdrop-filter');
    const [fill = '', arrow] = styles(`${TIP}, ${tip}`, 'background-color');

    expect(glass).toContain('blur');
    expect(flat).toEqual(['none', 'none']);
    expect(arrow).toBe(fill);
  });
});
