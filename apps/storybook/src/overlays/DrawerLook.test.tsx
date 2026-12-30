import {
  Drawer,
  type DrawerProps,
  type DrawerSide,
  Material,
} from '@burni-ui/react';
import { type FC, useState } from 'react';
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import {
  page,
  userEvent,
} from 'vitest/browser';

import {
  all,
  createStage,
  nextFrame,
  one,
  still,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const ROOT = '.burni-drawer';
const HEAD = '.burni-drawer__head';
const SCRIM = '.burni-drawer__scrim';
const PLACE = '.burni-drawer__positioner';
const GAP = 8;

const SIDES: readonly DrawerSide[] = [
  'start',
  'end',
  'top',
  'bottom',
];

const settle = async (): Promise<void> => {
  await expect.poll(() => {
    return one(ROOT).getAnimations({ subtree: true }).length;
  }).toBe(0);
};

// Heard as it starts, so a slow machine cannot miss it.
const hearScrim = (): string[] => {
  const heard: string[] = [];

  const scrim = one(SCRIM);

  scrim
    .addEventListener('transitionrun', ({ propertyName }) => {
      heard.push(propertyName);
    });

  return heard;
};

const point = (target: Element, type: string, clientX: number, clientY: number): void => {
  target.dispatchEvent(new PointerEvent(type, {
    bubbles: true,
    cancelable: true,
    pointerId: 1,
    pointerType: 'mouse',
    clientX,
    clientY,
  }));
};

const Owner: FC<Pick<DrawerProps, 'side' | 'onClose'>> = ({ side, onClose }) => {
  const [open, setOpen] = useState(true);

  return (
    <Drawer
      open={open}
      side={side}
      title="Runs"
      onClose={() => {
        onClose();
        setOpen(false);
      }}
    >
      Body
    </Drawer>
  );
};

beforeEach(async () => {
  await page.viewport(900, 700);
});

describe('a drawer', () => {
  it('stands a small gap off the edge it is told, in either reading direction', async () => {
    const gaps = async (side: DrawerSide, dir: 'ltr' | 'rtl'): Promise<number[]> => {
      await stage.draw(
        <Material key={`${side}${dir}`} dir={dir}>
          <Drawer
            open
            side={side}
            title="Runs"
            onClose={vi.fn()}
          >
            Body
          </Drawer>
        </Material>,
      );

      await settle();

      const box = one(ROOT).getBoundingClientRect();

      const edges = [
        box.left,
        900 - box.right,
        box.top,
        700 - box.bottom,
      ];

      return edges.map(Math.round);
    };

    const start = await gaps('start', 'ltr');
    const end = await gaps('end', 'ltr');
    const top = await gaps('top', 'ltr');
    const bottom = await gaps('bottom', 'ltr');
    const flipped = await gaps('start', 'rtl');

    expect(start).toEqual([
      GAP,
      452,
      GAP,
      GAP,
    ]);

    expect(end).toEqual([
      452,
      GAP,
      GAP,
      GAP,
    ]);

    const centred = top.slice(0, 3);

    expect(centred).toEqual([
      230,
      230,
      GAP,
    ]);

    expect(bottom[3]).toBe(GAP);
    expect(bottom[2]).toBeGreaterThan(400);
    expect(flipped).toEqual(end);
  });

  it('has three widths, and gives way on a narrow screen', async () => {
    const width = async (size: DrawerProps['size']): Promise<number> => {
      await stage.draw(
        <Drawer
          open
          size={size}
          title="Runs"
          onClose={vi.fn()}
        >
          Body
        </Drawer>,
      );

      const { offsetWidth } = one(ROOT);

      return offsetWidth;
    };

    const small = await width('sm');
    const middle = await width('md');
    const large = await width('lg');

    await page.viewport(320, 700);

    const { offsetWidth: narrow } = one(ROOT);

    expect([
      small,
      middle,
      large,
    ]).toEqual([
      360,
      440,
      640,
    ]);

    expect(narrow).toBe(304);
  });

  it('scrolls its body between a head and a foot that stay, and leaves some page in sight', async () => {
    const height = { height: '2000px' };

    await stage.draw(
      <Drawer
        open
        side="bottom"
        title="Log"
        footer="Actions"
        onClose={vi.fn()}
      >
        <div style={height}>Long</div>
      </Drawer>,
    );

    await settle();

    const body = one('.burni-drawer__body');
    const foot = one('.burni-drawer__foot');
    const before = foot.getBoundingClientRect().bottom;

    body.scrollTop = 500;

    const { scrollTop } = body;
    const after = foot.getBoundingClientRect().bottom;
    const { top } = one(ROOT).getBoundingClientRect();

    expect(scrollTop).toBe(500);
    expect(after).toBe(before);
    expect(after).toBeCloseTo(700 - GAP, 0);
    expect(top).toBeGreaterThan(90);
  });

  it('shows a grip on a bottom sheet that can be dragged away, and on nothing else', async () => {
    const grips: number[] = [];

    for (const side of SIDES) {
      await stage.draw(
        <Drawer
          open
          side={side}
          title="Runs"
          onClose={vi.fn()}
        >
          Body
        </Drawer>,
      );

      const { length } = all('.burni-drawer__grip');

      grips.push(length);
    }

    await stage.draw(
      <Drawer
        open
        side="bottom"
        dismissable={false}
        title="Runs"
        onClose={vi.fn()}
      >
        Body
      </Drawer>,
    );

    const held = all('.burni-drawer__grip');

    expect(grips).toEqual([
      0,
      0,
      0,
      1,
    ]);

    expect(held).toHaveLength(0);
  });

  it('is opaque on a flat surface and glass on any other', async () => {
    const drawer = (
      <Drawer
        open
        title="Runs"
        onClose={vi.fn()}
      >
        Body
      </Drawer>
    );

    await stage.draw(drawer);

    const [glass] = styles(ROOT, 'backdrop-filter');

    await stage.draw(<Material key="flat" tier="flat">{drawer}</Material>);

    const [flat] = styles(ROOT, 'backdrop-filter');

    expect(glass).not.toBe('none');
    expect(flat).toBe('none');
  });
});

describe('opening and closing', () => {
  it('slides out of the screen, then is gone, and gives focus back', async () => {
    const draw = async (open: boolean): Promise<void> => {
      await stage.draw(
        <>
          <button type="button" className="outside">Outside</button>
          <Drawer
            open={open}
            title="Runs"
            onClose={vi.fn()}
          >
            Body
          </Drawer>
        </>,
      );
    };

    await draw(false);

    const outside = one('.outside');
    const fades = hearScrim();

    outside.focus();
    await draw(true);
    await settle();

    const arriving = [...fades];

    const inside = one(ROOT).contains(document.activeElement);

    await draw(false);

    let furthest = 0;

    await expect.poll(() => {
      const { left } = one(ROOT).getBoundingClientRect();

      furthest = Math.max(furthest, left);

      return styles(PLACE, 'display');
    }, { interval: 10 }).toEqual(['none']);

    const shut = styles(SCRIM, 'display');

    expect(inside).toBe(true);
    expect(arriving).toEqual(['opacity']);
    expect(fades).toEqual(['opacity', 'opacity']);
    expect(furthest).toBeGreaterThan(600);
    expect(shut).toEqual(['none']);

    await expect.poll(() => {
      return document.activeElement === outside;
    }).toBe(true);
  });

  it('closes when the page behind it is pressed', async () => {
    const onClose = vi.fn();

    await stage.draw(<Owner side="end" onClose={onClose} />);
    await settle();

    // Zag takes pointer events off the page behind and listens on the document instead.
    await userEvent.click(one(PLACE), {
      force: true,
      position: {
        x: 5,
        y: 300,
      },
    });

    await expect.poll(() => {
      return styles(PLACE, 'display');
    }).toEqual(['none']);

    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe('a swipe by the head', () => {
  const swipe = async (distance: number): Promise<void> => {
    const { left, top } = one(HEAD).getBoundingClientRect();
    const x = left + 100;
    const y = top + 10;

    point(one(HEAD), 'pointerdown', x, y);

    for (let step = 1; step <= 10; step += 1) {
      point(document.body, 'pointermove', x, y + ((distance * step) / 10));
      await nextFrame();
    }
  };

  it('carries the panel and thins the scrim, and closes it past a quarter', async () => {
    const onClose = vi.fn();

    await stage.draw(<Owner side="bottom" onClose={onClose} />);
    await settle();

    const { top: rest } = one(ROOT).getBoundingClientRect();

    await swipe(70);

    await expect.poll(() => {
      const { top } = one(ROOT).getBoundingClientRect();

      return Math.round(top - rest);
    }).toBeGreaterThan(50);

    const [scrim] = styles(SCRIM, 'opacity');
    const opacity = Number(scrim);

    point(document.body, 'pointerup', 450, 690);

    expect(opacity).toBeLessThan(0.8);

    await expect.poll(() => {
      return styles(PLACE, 'display');
    }).toEqual(['none']);

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('glides back with its scrim when let go too soon', async () => {
    await stage.draw(<Owner side="bottom" onClose={vi.fn()} />);
    await settle();

    const { top: rest } = one(ROOT).getBoundingClientRect();
    const fades = hearScrim();

    await swipe(20);
    await nextFrame();

    const { length: held } = fades;

    await new Promise((resolve) => {
      setTimeout(resolve, 150);
    });

    point(document.body, 'pointerup', 450, 690);

    await expect.poll(() => {
      return fades;
    }).toEqual(['opacity']);

    await settle();
    await still(SCRIM);

    const { top } = one(ROOT).getBoundingClientRect();
    const scrim = styles(SCRIM, 'opacity');

    expect(held).toBe(0);
    expect(top).toBe(rest);
    expect(scrim).toEqual(['1']);
  });

  it('comes back when its owner keeps it open, and still slides out later', async () => {
    const onClose = vi.fn();

    const draw = async (open: boolean): Promise<void> => {
      await stage.draw(
        <Drawer
          open={open}
          side="bottom"
          title="Runs"
          onClose={onClose}
        >
          Body
        </Drawer>,
      );
    };

    await draw(true);

    await settle();

    const { top: rest } = one(ROOT).getBoundingClientRect();

    await swipe(70);
    point(document.body, 'pointerup', 450, 690);

    await expect.poll(() => {
      return onClose.mock.calls.length;
    }).toBe(1);

    await expect.poll(() => {
      return one(ROOT).getBoundingClientRect().top;
    }).toBe(rest);

    const slid = new Promise<string>((resolve) => {
      one(ROOT)
        .addEventListener('animationstart', ({ animationName }) => {
          resolve(animationName);
        }, { once: true });
    });

    await draw(false);
    await expect(slid).resolves.not.toBe('none');
  });

  it('does not move one that must be answered', async () => {
    await stage.draw(
      <Drawer
        open
        side="bottom"
        dismissable={false}
        title="Runs"
        onClose={vi.fn()}
      >
        Body
      </Drawer>,
    );

    await settle();

    const { top: rest } = one(ROOT).getBoundingClientRect();

    await swipe(70);

    const { top } = one(ROOT).getBoundingClientRect();

    point(document.body, 'pointerup', 450, 690);
    await userEvent.keyboard('{Escape}');

    expect(top).toBe(rest);
  });
});
