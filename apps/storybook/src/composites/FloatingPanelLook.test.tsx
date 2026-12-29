import {
  FloatingPanel,
  type FloatingPanelProps,
  Material,
  Select,
} from '@burni-ui/react';
import { type FC, useState } from 'react';
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { page, userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const ROOT = '.burni-floating-panel';
const HEAD = '.burni-floating-panel__head';
const DRAG = '.burni-floating-panel__drag';
const PLACE = '.burni-floating-panel__positioner';

const SIZE = {
  width: 300,
  height: 200,
};

const WIDE = {
  width: 500,
  height: 200,
};

const CORNER = {
  x: 100,
  y: 100,
};

const AGENTS = [
  {
    value: 'cc',
    label: 'Claude Code',
  },
];

const Owner: FC<Partial<FloatingPanelProps>> = (props) => {
  const [open, setOpen] = useState(true);

  return (
    <FloatingPanel
      open={open}
      title="Log"
      defaultSize={SIZE}
      onClose={() => {
        setOpen(false);
      }}
      {...props}
    >
      Body
    </FloatingPanel>
  );
};

const box = (): number[] => {
  const {
    left,
    top,
    width,
    height,
  } = one(ROOT).getBoundingClientRect();

  const edges = [
    left,
    top,
    width,
    height,
  ];

  return edges.map(Math.round);
};

const settle = async (): Promise<void> => {
  await expect.poll(() => {
    return one(ROOT).checkVisibility() && one(ROOT).getAnimations().length === 0;
  }).toBe(true);
};

const drag = async (target: Element, dx: number, dy: number): Promise<void> => {
  const rect = target.getBoundingClientRect();
  const x = rect.left + (rect.width / 2);
  const y = rect.top + (rect.height / 2);
  const steps = [
    [
      'pointerdown',
      x,
      y,
    ],
    [
      'pointermove',
      x + dx,
      y + dy,
    ],
    [
      'pointerup',
      x + dx,
      y + dy,
    ],
  ] as const;

  const capture = vi.spyOn(Element.prototype, 'setPointerCapture').mockReturnValue();

  for (const [
    type,
    clientX,
    clientY,
  ] of steps) {
    target.dispatchEvent(new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      pointerType: 'mouse',
      buttons: type === 'pointerup' ? 0 : 1,
      clientX,
      clientY,
    }));

    await new Promise(requestAnimationFrame);
  }

  capture.mockRestore();
};

beforeEach(async () => {
  await page.viewport(900, 700);
});

describe('a floating panel', () => {
  it('opens in the middle of the screen, and inside a screen smaller than it', async () => {
    await stage.draw(<Owner />);
    await settle();

    const middle = box();

    expect(middle).toEqual([
      300,
      250,
      300,
      200,
    ]);

    await page.viewport(320, 600);
    await stage.draw(<Owner key="small" defaultSize={WIDE} />);
    await settle();

    await expect.poll(box).toEqual([
      0,
      200,
      320,
      200,
    ]);
  });

  it('is moved by its title, and not when it is not draggable', async () => {
    await stage.draw(<Owner />);
    await settle();
    await drag(one(DRAG), 60, -40);

    await expect.poll(box).toEqual([
      360,
      210,
      300,
      200,
    ]);

    await stage.draw(<Owner key="still" draggable={false} />);
    await settle();
    await drag(one(DRAG), 60, -40);

    const still = box();

    expect(still[0]).toBe(300);
  });

  it('is sized by a corner, down to its smallest size', async () => {
    await stage.draw(<Owner />);
    await settle();
    await drag(one('[data-axis="se"]'), 50, 30);

    await expect.poll(box).toEqual([
      300,
      250,
      350,
      230,
    ]);

    await drag(one('[data-axis="se"]'), -300, -200);

    await expect.poll(box).toEqual([
      300,
      250,
      240,
      120,
    ]);
  });

  it('shrinks to its head, fills the screen, and comes back as it was', async () => {
    await stage.draw(<Owner />);
    await settle();
    await userEvent.click(page.getByRole('button', { name: 'Minimise' }));

    await expect.poll(() => {
      return one(ROOT).offsetHeight;
    }).toBe(one(HEAD).offsetHeight);

    await userEvent.click(page.getByRole('button', { name: 'Restore' }));

    await expect.poll(box).toEqual([
      300,
      250,
      300,
      200,
    ]);

    await userEvent.dblClick(one(DRAG));

    await expect.poll(box).toEqual([
      0,
      0,
      900,
      700,
    ]);

    const [corner] = styles(ROOT, 'border-top-left-radius');

    expect(corner).toBe('0px');
  });

  it('comes to the front when it is pressed, and stays under a popup of its own', async () => {
    const [near, far] = [
      {
        x: 40,
        y: 40,
      },
      {
        x: 400,
        y: 40,
      },
    ];

    await stage.draw(
      <>
        <FloatingPanel
          open
          title="One"
          defaultPosition={near}
          onClose={vi.fn()}
        >
          <Select
            label="Agent"
            options={AGENTS}
            value={null}
            onValueChange={vi.fn()}
          />
        </FloatingPanel>
        <FloatingPanel
          open
          title="Two"
          defaultPosition={far}
          onClose={vi.fn()}
        >
          Body
        </FloatingPanel>
      </>,
    );

    const levels = (): number[] => {
      return styles(PLACE, 'z-index').map(Number);
    };

    await settle();
    await userEvent.click(page.getByRole('heading', { name: 'One' }));

    await expect.poll(levels).toEqual([42, 41]);

    await userEvent.click(page.getByRole('heading', { name: 'Two' }));

    await expect.poll(levels).toEqual([41, 42]);

    await userEvent.click(page.getByRole('combobox', { name: 'Agent' }));

    const option = page.getByRole('option', { name: 'Claude Code' });

    await expect.element(option).toBeVisible();

    const {
      left,
      top,
      width,
      height,
    } = option
      .element()
      .getBoundingClientRect();
    const front = document.elementFromPoint(left + (width / 2), top + (height / 2));

    const isOver = option
      .element()
      .contains(front);

    expect(isOver).toBe(true);
  });

  it('is ringed for the keyboard and not for the pointer', async () => {
    await stage.draw(<Owner />);
    await settle();
    await userEvent.click(one(DRAG));

    const [pressed] = styles(ROOT, 'outline-width');

    expect(pressed).toBe('0px');

    await userEvent.keyboard('{Tab}{Shift>}{Tab}{/Shift}');

    await expect.poll(() => {
      return styles(ROOT, 'outline-width')[0];
    }).toBe('2px');
  });

  it('keeps its place and size until it has left the screen', async () => {
    await stage.draw(<Owner defaultPosition={CORNER} />);
    await settle();
    await drag(one(DRAG), 200, 100);

    const places = new Set<string>();

    const watch = (): void => {
      const root = one(ROOT);

      if (root.checkVisibility()) {
        places.add(one(PLACE).style.getPropertyValue('--x'));
        requestAnimationFrame(watch);
      }
    };

    // From the page itself, since a slow machine hears of the press only once the panel has gone.
    document.addEventListener('click', () => {
      requestAnimationFrame(watch);
    }, { once: true });

    await userEvent.click(page.getByRole('button', { name: 'Close' }));

    await expect.poll(() => {
      return one(ROOT).hidden;
    }).toBe(true);

    const seen = [...places];

    expect(seen).toEqual(['300px']);
  });

  it('is glass, and solid on a flat page', async () => {
    await stage.draw(<Owner />);
    await settle();

    const [glass] = styles(ROOT, 'backdrop-filter');

    await stage.draw(<Material tier="flat"><Owner /></Material>);
    await settle();

    const [flat] = styles(ROOT, 'backdrop-filter');
    const count = all(ROOT).length;

    expect(glass).toContain('blur');
    expect(flat).toBe('none');
    expect(count).toBe(1);
  });
});
