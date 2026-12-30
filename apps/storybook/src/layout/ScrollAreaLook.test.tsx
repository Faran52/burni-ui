import {
  type Column,
  Material,
  ScrollArea,
  type ScrollAreaNamedProps,
  Table,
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
import { setOut } from '../utils/transitionUtils.ts';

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

const ROWS = ['run 1'];

const keyOf = (run: string): string => {
  return run;
};

const COLUMNS: readonly Column<string>[] = [
  {
    key: 'id',
    header: 'Id',
    render: keyOf,
  },
];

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

const draw = async (props: Partial<ScrollAreaNamedProps> = {}, dir: 'ltr' | 'rtl' = 'ltr'): Promise<void> => {
  await stage.draw(
    <Material dir={dir}>
      <ScrollArea
        label="Log"
        maxHeight="100px"
        {...props}
      >
        <div style={BIG}>Log</div>
      </ScrollArea>
    </Material>,
  );

  await expect.poll(() => {
    return styles(BAR, 'display');
  }).toEqual(['flex', 'flex']);

  // The bars make room for the corner a moment after they show.
  await expect.poll(() => {
    return box(`${BAR}${ACROSS}`).width;
  }).toBeLessThan(box(ROOT).width);
};

beforeEach(async () => {
  await page.viewport(900, 400);
  await userEvent.unhover(document.body);
});

afterEach(async () => {
  await setMotion('');
});

describe('a scroll area', () => {
  it('leaves the words of a table whole', async () => {
    await stage.draw(
      <ScrollArea label="Log">
        <Table
          columns={COLUMNS}
          rows={ROWS}
          rowKey={keyOf}
        />
      </ScrollArea>,
    );

    // The rows can come a moment after the table.
    await expect.poll(() => {
      return styles('.burni-table td, .burni-scroll-area__content', 'overflow-wrap');
    }).toEqual(['anywhere', 'normal']);
  });

  it('breaks a long word to its width, and still scrolls to what is kept on one line', async () => {
    const word = 'node_modules/'.repeat(40);

    await stage.draw(<ScrollArea label="Log">{word}</ScrollArea>);

    const { scrollWidth: broken, clientWidth: room } = one(VIEW);

    await stage.draw(<ScrollArea label="Log"><pre>{word}</pre></ScrollArea>);

    const { scrollWidth: kept } = one(VIEW);

    expect(broken).toBe(room);
    expect(kept).toBeGreaterThan(room);
  });

  it('scrolls inside a box of a set height when it has no height of its own', async () => {
    const holder = { height: '100px' };

    await stage.draw(
      <div style={holder}>
        <ScrollArea label="Log"><div style={TALL}>Log</div></ScrollArea>
      </div>,
    );

    const { clientHeight, scrollHeight } = one(VIEW);

    expect(clientHeight).toBe(100);
    expect(scrollHeight).toBe(400);
  });

  it('draws bars only for a side that overflows, and shows them under the pointer', async () => {
    await stage.draw(<ScrollArea label="Log"><div>Log</div></ScrollArea>);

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

    expect(way === 1 ? start.left - track.left : track.right - start.right).toBeCloseTo(3, 0);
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

    expect(moving).toEqual(['opacity, padding', 'opacity, padding']);

    expect(still).toEqual([
      'none',
      'none',
      'none',
      'none',
    ]);
  });

  it('widens a thumb inwards for a pointer on its bar, without moving the content', async () => {
    await draw();

    const names = setOut(`${BAR}${DOWN}`);
    const thumb = `${ROOT}__thumb${DOWN}`;
    const { width: slim, right } = box(thumb);
    const { clientWidth } = one(VIEW);

    await userEvent.hover(one(`${BAR}${DOWN}`));

    await expect.poll(() => {
      return box(thumb).width;
    }).toBe(8);

    const { clientWidth: after } = one(VIEW);
    const { right: edge } = box(thumb);

    expect(slim).toBe(5);
    expect(edge).toBe(right);
    expect(after).toBe(clientWidth);
    expect(names).toContain('padding-left');
  });

  it('waits before it takes its bars away, and not before it brings them', async () => {
    await draw();

    const [away] = styles(BAR, 'transition-delay');

    await userEvent.hover(one(VIEW));

    await expect.poll(() => {
      return styles(BAR, 'transition-delay')[0];
    }).toBe('0s');

    expect(away).toBe('0.42s, 0s');
  });

  it.each([
    ['ltr', 'to right'],
    ['rtl', 'to left'],
  ] as const)('fades an edge only where there is more past it, %s', async (dir, way) => {
    await draw({}, dir);

    const view = one(VIEW);
    const end = view.scrollWidth;

    const edges = (): string => {
      return styles(VIEW, 'mask-image').join('');
    };

    const drawn = (left: number, top: number): string => {
      const across = `linear-gradient(${way}, rgba(0, 0, 0, 0), rgb(0, 0, 0) ${String(left)}px`;
      const down = `linear-gradient(rgba(0, 0, 0, 0), rgb(0, 0, 0) ${String(top)}px`;

      const mask = edges();
      const sideways = mask.includes(across);
      const upright = mask.includes(down);

      return `${String(sideways)} ${String(upright)}`;
    };

    await expect.poll(() => {
      return drawn(0, 0);
    }).toBe('true true');

    view.scrollTo(dir === 'ltr' ? end : -end, view.scrollHeight);

    await expect.poll(() => {
      return drawn(16, 16);
    }).toBe('true true');

    await stage.draw(<ScrollArea label="Log" key="short">Log</ScrollArea>);

    const short = edges();

    expect(short).toBe('none');
  });
});
