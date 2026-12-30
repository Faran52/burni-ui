import { Marquee, Material } from '@burni-ui/react';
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
  all,
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';
import { setOut } from '../utils/transitionUtils.ts';

import type {} from '@vitest/browser-playwright';

const stage = createStage();

const ROOT = '.burni-marquee';
const VIEW = `${ROOT}__viewport`;
const CONTENT = `${ROOT}__content`;
const COAST = '--burni-marquee-coast';
const PLAY = 'animation-play-state';

const NAMES = [
  'Projects',
  'Sessions',
  'Worktrees',
  'Reviews',
  'Budgets',
  'Schedules',
  'Transcripts',
  'Permissions',
  'Notifications',
  'Integrations',
];

const ITEMS = NAMES
  .map((name) => {
    const link = <a href={`#${name}`}>{name}</a>;

    const item = {
      id: name,
      content: link,
    };

    return item;
  });

// Wide enough for a link to lie across the edge of the view, whichever way the row moves.
const CUT_OFF = { letterSpacing: '0.6px' };

const FEW = ITEMS.slice(0, 2);

const box = (selector: string): DOMRect => {
  return one(selector).getBoundingClientRect();
};

const left = (): number => {
  return box(CONTENT).left;
};

const seek = (share: number): void => {
  for (const animation of document.getAnimations()) {
    const duration = Number(animation.effect?.getComputedTiming().duration);

    animation.currentTime = duration * share;
  }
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

const outside = (): readonly (string | null)[] => {
  const view = box(VIEW);

  return all(`${CONTENT}[data-index="0"] a`)
    .filter((link) => {
      const { left: start, right: end } = link.getBoundingClientRect();

      return start < view.left || end > view.right;
    })
    .map((link) => {
      return link.textContent;
    });
};

beforeEach(async () => {
  await page.viewport(900, 400);
  await userEvent.unhover(document.body);
});

afterEach(async () => {
  await setMotion('');
});

describe('a marquee', () => {
  it('moves towards the side it is given', async () => {
    await stage.draw(
      <Marquee
        items={ITEMS}
        label="News"
        speed={200}
      />,
    );

    const start = left();

    await expect.poll(left).toBeLessThan(start - 10);

    await stage.draw(
      <Marquee
        key="end"
        items={ITEMS}
        label="News"
        speed={200}
        side="end"
      />,
    );

    const end = left();

    await expect.poll(left).toBeGreaterThan(end + 10);
  });

  it('covers the view through the whole loop, however few items it has', async () => {
    await stage.draw(<Marquee items={FEW} label="News" />);

    seek(0.999);

    const view = box(VIEW);
    const [first, second] = all(CONTENT)
      .map((content) => {
        return content.getBoundingClientRect();
      });

    expect(second?.left).toBeCloseTo(first?.right ?? 0, 0);
    expect(second?.right).toBeGreaterThanOrEqual(view.right);
  });

  it('moves at its speed, in pixels a second', async () => {
    await stage.draw(
      <Marquee
        items={ITEMS}
        label="News"
        speed={100}
      />,
    );

    const { width } = box(CONTENT);

    await expect.poll(() => {
      const [duration = ''] = styles(CONTENT, 'animation-duration');

      return Math.round(Number.parseFloat(duration) * 100);
    }).toBe(Math.round(width));
  });

  it('stops under the pointer, and for focus inside it after the pointer has left', async () => {
    await stage.draw(
      <Marquee
        items={ITEMS}
        label="News"
        speed={1}
      />,
    );

    const link = one(`${CONTENT} a`);
    const before = styles(CONTENT, PLAY);

    // The whole of it, since Playwright waits for what it hovers to stand still.
    await userEvent.hover(one(ROOT));

    const under = styles(CONTENT, PLAY);

    await userEvent.click(link);
    await userEvent.unhover(link);

    const focused = styles(CONTENT, PLAY);

    link.blur();

    const after = styles(CONTENT, PLAY);

    expect(before).toEqual(['running', 'running']);
    expect(under).toEqual(['paused', 'paused']);
    expect(focused).toEqual(['paused', 'paused']);
    expect(after).toEqual(['running', 'running']);
  });

  it.each(['start', 'end'] as const)('towards the %s, shows the keyboard each link once', async (side) => {
    await stage.draw(
      <div style={CUT_OFF}>
        <Marquee
          items={ITEMS}
          label="News"
          side={side}
        />
        <button type="button">After</button>
      </div>,
    );

    seek(0.6);

    for (const name of NAMES) {
      await userEvent.tab();

      const { activeElement } = document;

      expect(activeElement?.textContent).toBe(name);

      await expect.poll(outside).not.toContain(name);
    }

    await userEvent.tab();

    expect(document.activeElement?.textContent).toBe('After');
  });

  it('stands still for reduced motion, with every item in view once', async () => {
    await setMotion('reduce');
    await stage.draw(<Marquee items={ITEMS} label="News" />);

    const { length } = document.getAnimations();
    const hidden = outside();
    const shown = styles(CONTENT, 'visibility');

    expect(length).toBe(0);
    expect(hidden).toEqual([]);
    expect(shown).toEqual(['visible', 'hidden']);
  });

  it('stands still while its owner says so', async () => {
    await stage.draw(
      <Marquee
        items={ITEMS}
        label="News"
        paused
      />,
    );

    const states = styles(CONTENT, PLAY);

    expect(states).toEqual(['paused', 'paused']);
  });

  it.each([
    [
      'start',
      'ltr',
      '-42px',
    ],
    [
      'end',
      'ltr',
      '42px',
    ],
    [
      'start',
      'rtl',
      '42px',
    ],
    [
      'end',
      'rtl',
      '-42px',
    ],
  ] as const)('towards the %s in %s, coasts to its stop and gathers speed again', async (side, dir, far) => {
    await stage.draw(
      <Material dir={dir}>
        <Marquee
          items={ITEMS}
          label="News"
          speed={200}
          side={side}
        />
      </Material>,
    );

    const names = setOut(ROOT);

    const coast = (): string | undefined => {
      return styles(ROOT, COAST)[0];
    };

    const rest = coast();

    await userEvent.hover(one(ROOT));
    await expect.poll(coast).toBe(far);
    await userEvent.unhover(document.body);
    await expect.poll(coast).toBe('0px');

    expect(rest).toBe('0px');
    expect(names).toEqual(new Set([COAST]));
  });

  it('coasts to a stop its owner calls for', async () => {
    const draw = async (paused: boolean): Promise<void> => {
      await stage.draw(
        <Marquee
          items={ITEMS}
          label="News"
          paused={paused}
        />,
      );
    };

    await draw(false);

    const names = setOut(ROOT);

    await draw(true);

    await expect.poll(() => {
      return styles(ROOT, COAST)[0];
    }).toBe('-10.5px');

    expect(names).toEqual(new Set([COAST]));
  });
});
