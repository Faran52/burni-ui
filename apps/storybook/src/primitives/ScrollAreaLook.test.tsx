import {
  Material,
  ScrollArea,
  type ScrollAreaProps,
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

import {
  createStage,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

import type {} from '@vitest/browser-playwright';

const stage = createStage();

const ROOT = '.burni-scroll-area';
const VIEW = `${ROOT}__viewport`;
const BAR = `${ROOT}__bar`;
const ACROSS = '[data-orientation="horizontal"]';
const DOWN = '[data-orientation="vertical"]';

const TALL = { height: '400px' };
const BIG = {
  width: '1200px',
  height: '400px',
};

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

const draw = async (props: Partial<ScrollAreaProps> = {}, dir: 'ltr' | 'rtl' = 'ltr'): Promise<void> => {
  await stage.draw(
    <Material dir={dir}>
      <ScrollArea maxHeight="100px" {...props}>
        <div style={BIG}>Log</div>
      </ScrollArea>
    </Material>,
  );

  await expect.poll(() => {
    return styles(BAR, 'display');
  }).toEqual(['flex', 'flex']);
};

beforeEach(async () => {
  await page.viewport(900, 400);
  await userEvent.unhover(document.body);
});

afterEach(async () => {
  await setMotion('');
});

describe('a scroll area', () => {
  it('scrolls inside a box of a set height when it has no height of its own', async () => {
    const holder = { height: '100px' };

    await stage.draw(
      <div style={holder}>
        <ScrollArea><div style={TALL}>Log</div></ScrollArea>
      </div>,
    );

    const { clientHeight, scrollHeight } = one(VIEW);

    expect(clientHeight).toBe(100);
    expect(scrollHeight).toBe(400);
  });

  it('draws bars only for a side that overflows, and shows them under the pointer', async () => {
    await stage.draw(<ScrollArea><div>Log</div></ScrollArea>);

    await expect.poll(() => {
      return styles(BAR, 'display');
    }).toEqual(['none', 'none']);

    await draw();

    const away = styles(BAR, 'opacity');

    await userEvent.hover(one(VIEW));

    expect(away).toEqual(['0', '0']);

    await expect.poll(() => {
      return styles(BAR, 'opacity');
    }).toEqual(['1', '1']);
  });

  it('gives each thumb the share of its bar that is in view', async () => {
    await draw();

    await expect.poll(() => {
      const across = box(`${ROOT}__thumb${ACROSS}`).width / box(`${BAR}${ACROSS}`).width;
      const down = box(`${ROOT}__thumb${DOWN}`).height / box(`${BAR}${DOWN}`).height;

      return `${across.toFixed(1)} ${down.toFixed(1)}`;
    }).toBe('0.5 0.3');
  });

  it.each([
    ['ltr', 1],
    ['rtl', -1],
  ] as const)('drags sideways to the far end, %s', async (dir, way) => {
    await draw({}, dir);

    const thumb = one(`${ROOT}__thumb${ACROSS}`);
    const bar = one(`${BAR}${ACROSS}`);
    const start = thumb.getBoundingClientRect();
    const track = bar.getBoundingClientRect();

    const targetPosition = {
      x: way === 1 ? track.width - 4 : 4,
      y: 5,
    };

    await userEvent.dragAndDrop(thumb, bar, { targetPosition });

    await expect.poll(() => {
      return one(VIEW).scrollLeft * way;
    }).toBeGreaterThan(500);

    const down = box(`${BAR}${DOWN}`);
    const area = box(ROOT);

    expect(way === 1 ? start.left - track.left : track.right - start.right).toBeCloseTo(2, 0);
    expect(way === 1 ? down.right : down.left).toBe(way === 1 ? area.right : area.left);
  });

  it('takes the keyboard by name, inside a ring of its own, and scrolls', async () => {
    await draw({ 'aria-label': 'Run log' });
    await userEvent.tab();

    await still(VIEW);

    const view = page.getByRole('region', { name: 'Run log' }).element();
    const ring = [
      'outline-style',
      'outline-width',
      'outline-offset',
    ]
      .map((property) => {
        return styles(VIEW, property)[0];
      });

    expect(document.activeElement).toBe(view);

    expect(ring).toEqual([
      'solid',
      '2px',
      '-2px',
    ]);

    await userEvent.keyboard('{ArrowDown}');

    await expect.poll(() => {
      return view.scrollTop;
    }).toBeGreaterThan(0);
  });

  it('shows its bars at once for reduced motion', async () => {
    await draw();

    const moving = styles(BAR, 'transition-property');

    await setMotion('reduce');

    const still = styles(`${BAR}, ${ROOT}__thumb`, 'transition-property');

    expect(moving).toEqual(['opacity', 'opacity']);

    expect(still).toEqual([
      'none',
      'none',
      'none',
      'none',
    ]);
  });
});
