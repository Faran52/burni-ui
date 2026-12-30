import {
  Dialog,
  Material,
  Tour,
  type TourProps,
  type TourStep,
} from '@burni-ui/react';
import { type FC, useState } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import {
  cdp,
  page,
  userEvent,
} from 'vitest/browser';

import { holdHalfway } from '../utils/holdUtils.ts';
import {
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const CARD = '.burni-tour';
const SCRIM = '.burni-tour__scrim';
const SPOTLIGHT = '.burni-tour__spotlight';

const byId = (id: string) => {
  return (): HTMLElement | null => {
    return document.querySelector<HTMLElement>(`#${id}`);
  };
};

const STEPS: readonly TourStep[] = [
  {
    id: 'near',
    title: 'Near',
    detail: 'At the top.',
    target: byId('near'),
  },
  {
    id: 'far',
    title: 'Far',
    detail: 'Down the page.',
    target: byId('far'),
    placement: 'top',
  },
  {
    id: 'lost',
    title: 'Lost',
    detail: 'Not on the page.',
    target: byId('lost'),
  },
];

const NEAR = {
  width: '200px',
  height: '40px',
  marginBlock: '40px 1800px',
};

const FAR = {
  width: '120px',
  height: '60px',
  marginBlockEnd: '400px',
};

// A page three screens long, with something to point at on the first and the last.
const Owner: FC<Partial<TourProps>> = (props) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
        }}
      >
        Start
      </button>
      <div id="near" style={NEAR}>Near</div>
      <div id="far" style={FAR}>Far</div>
      <Tour
        steps={STEPS}
        open={open}
        onClose={() => {
          setOpen(false);
        }}
        {...props}
      />
    </>
  );
};

const box = (selector: string): number[] => {
  const {
    left,
    top,
    width,
    height,
  } = one(selector).getBoundingClientRect();

  const edges = [
    left,
    top,
    width,
    height,
  ];

  return edges.map(Math.round);
};

// The target with six pixels of air on every side.
const around = (selector: string): number[] => {
  const [
    left = 0,
    top = 0,
    width = 0,
    height = 0,
  ] = box(selector);

  const edges = [
    left - 6,
    top - 6,
    width + 12,
    height + 12,
  ];

  return edges;
};

const press = async (name: string): Promise<void> => {
  await userEvent.click(page.getByRole('button', { name }));
};

const lights = async (selector: string): Promise<void> => {
  await expect.poll(() => {
    const off = box(SPOTLIGHT)
      .map((edge, index) => {
        return Math.abs(edge - (around(selector)[index] ?? 0));
      });

    return Math.max(...off);
  }).toBeLessThanOrEqual(1);
};

const start = async (): Promise<void> => {
  await press('Start');

  const card = page.getByRole('dialog', { name: 'Near' });

  await expect.element(card).toBeVisible();
  await lights('#near');
};

const isIn = (x: number, y: number, selector: string): boolean => {
  return document.elementFromPoint(x, y)?.closest(selector) !== null;
};

const motion = async (value: string): Promise<void> => {
  await cdp().send('Emulation.setEmulatedMedia', {
    features: [{
      name: 'prefers-reduced-motion',
      value,
    }],
  });
};

const shows = async (name: string): Promise<void> => {
  const card = page.getByRole('dialog', { name });

  await expect.element(card).toBeVisible();
};

afterEach(() => {
  vi.restoreAllMocks();
});

beforeEach(async () => {
  await page.viewport(900, 700);
  scrollTo(0, 0);
});

describe('a tour', () => {
  it('lights its target and stands under it, clear of it', async () => {
    await stage.draw(<Owner />);
    await start();

    await expect.poll(() => {
      const target = one('#near').getBoundingClientRect();
      const card = one(CARD).getBoundingClientRect();

      return Math.round(card.top - target.bottom);
    }).toBe(16);

    const [width] = styles(CARD, 'width');

    expect(width).toBe('320px');
  });

  it('leaves what it lights in reach and covers the rest, down the whole page', async () => {
    await stage.draw(<Owner />);
    await start();

    const {
      left,
      top,
      width,
      height,
    } = one('#near').getBoundingClientRect();
    const isLit = isIn(left + (width / 2), top + (height / 2), '#near');
    const isCovered = isIn(850, 690, SCRIM);

    expect(isLit).toBe(true);
    expect(isCovered).toBe(true);

    scrollTo(0, 1400);

    await expect.poll(() => {
      return isIn(850, 690, SCRIM);
    }).toBe(true);
  });

  it('scrolls to a target off the screen, and glides there', async () => {
    await stage.draw(<Owner />);
    await start();
    await press('Next');

    await expect.poll(() => {
      return one(SPOTLIGHT).getAnimations().length + one(SCRIM).getAnimations().length;
    }, { interval: 5 }).toBeGreaterThan(1);

    await lights('#far');

    const { top, bottom } = one('#far').getBoundingClientRect();
    const cardBottom = one(CARD).getBoundingClientRect().bottom;

    expect(top).toBeGreaterThanOrEqual(0);
    expect(bottom).toBeLessThanOrEqual(700);
    expect(cardBottom).toBeLessThan(top);
  });

  it('stands in the middle, over a whole scrim, when its target is missing', async () => {
    await stage.draw(<Owner />);
    await start();
    await press('Next');
    await lights('#far');
    await press('Next');

    const card = page.getByRole('dialog', { name: 'Lost' });

    await expect.element(card).toBeVisible();

    await expect.poll(() => {
      const {
        left,
        right,
        top,
        bottom,
      } = one(CARD).getBoundingClientRect();

      const middle = [
        Math.round((left + right) / 2),
        Math.round((top + bottom) / 2),
      ];

      return middle;
    }).toEqual([450, 350]);

    const spotlight = document.querySelector(SPOTLIGHT);
    const scrim = box(SCRIM);

    expect(spotlight).toBeNull();

    expect(scrim).toEqual([
      0,
      0,
      900,
      700,
    ]);
  });

  it('stands over the dialog it points into, and can be used there', async () => {
    const onClose = vi.fn();
    const steps = STEPS.slice(0, 1);

    await stage.draw(
      <Dialog
        open
        title="Settings"
        onClose={onClose}
      >
        <Owner steps={steps} />
      </Dialog>,
    );

    await start();
    await press('Done');

    await expect.poll(() => {
      return document.querySelector(CARD) === null;
    }).toBe(true);

    expect(onClose).not.toHaveBeenCalled();
  });

  it('gives the focus back once it has left', async () => {
    await stage.draw(<Owner />);
    await start();
    await userEvent.keyboard('{Escape}');

    await expect.poll(() => {
      return document.querySelector(CARD) === null;
    }).toBe(true);

    await expect.poll(() => {
      return document.activeElement?.textContent;
    }).toBe('Start');
  });

  it('is ringed for the keyboard and not for the pointer', async () => {
    await stage.draw(<Owner />);
    await start();

    const [pressed] = styles(CARD, 'outline-width');

    expect(pressed).toBe('0px');

    await userEvent.keyboard('{Escape}');

    await expect.poll(() => {
      return document.activeElement?.textContent;
    }).toBe('Start');

    await userEvent.keyboard('{Enter}');

    await expect.poll(() => {
      return document.querySelector(CARD)?.matches(':focus') === true && styles(CARD, 'outline-width')[0] === '2px';
    }).toBe(true);
  });

  it('is glass, and solid on a flat page', async () => {
    const steps = STEPS.slice(0, 1);

    await stage.draw(
      <Tour
        open
        steps={steps}
        onClose={vi.fn()}
      />,
    );

    await expect.poll(() => {
      return styles(CARD, 'backdrop-filter')[0];
    }).toContain('blur');

    await stage.draw(
      <Material tier="flat">
        <Tour
          open
          steps={steps}
          onClose={vi.fn()}
        />
      </Material>,
    );

    await expect.poll(() => {
      return styles(CARD, 'backdrop-filter')[0];
    }).toBe('none');
  });

  it('carries its card to the middle as the light closes, its words trading places', async () => {
    const steps = STEPS
      .filter(({ id }) => {
        return id !== 'far';
      });

    await stage.draw(<Owner steps={steps} />);
    await start();

    const [first] = styles('.burni-tour__title', 'animation-name');
    const from = one(CARD).getBoundingClientRect().top;

    holdHalfway();
    await press('Next');
    await shows('Lost');

    const { top } = one(CARD).getBoundingClientRect();
    const [next] = styles('.burni-tour__title', 'animation-name');
    const [hole] = styles(SCRIM, 'clip-path');

    expect(top).toBeGreaterThan(from);
    expect(top).toBeLessThan(290);
    expect(hole).toContain('path');
    expect(first).toBe('none');
    expect(next).not.toBe('none');
  });

  it('changes its step at once for a reader who asked for less motion', async () => {
    await stage.draw(<Owner />);
    await start();

    const held = holdHalfway();

    await motion('reduce');
    await press('Next');
    await shows('Far');

    const [turned] = styles('.burni-tour__title', 'animation-name');

    await motion('');

    expect(turned).toBe('none');
    expect(held).toEqual([]);
  });

  it('stays on its target as the page scrolls, with no glide', async () => {
    await stage.draw(<Owner />);
    await start();

    const glided = vi.fn();

    one(SPOTLIGHT).addEventListener('transitionrun', glided);
    scrollTo(0, 30);

    const [light, target] = [box(SPOTLIGHT), around('#near')];

    await lights('#near');

    expect(light).toEqual(target);
    expect(glided).not.toHaveBeenCalled();
  });

  it('fills its progress from the side the words start on', async () => {
    await stage.draw(<Owner />);
    await start();

    const [fromLeft] = styles('.burni-tour__fill', 'transform-origin');

    await stage.draw(<Material dir="rtl"><Owner key="rtl" id="walk" /></Material>);
    await start();

    const [fromRight] = styles('#walk .burni-tour__fill', 'transform-origin');

    expect(fromLeft).toMatch(/^0px/);
    expect(fromRight).not.toMatch(/^0px/);
  });
});
