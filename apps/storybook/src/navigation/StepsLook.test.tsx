import {
  Material,
  type Step,
  Steps,
} from '@burni-ui/react';
import {
  describe,
  expect,
  it,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  styles,
} from '../utils/lookUtils.ts';

const stage = createStage();

const STEPS: readonly Step[] = [
  {
    title: 'Pick',
    note: 'A source',
  },
  { title: 'Check' },
  { title: 'Send' },
];

const [BACK, NEXT] = ['.burni-steps__nav button:first-child', '.burni-steps__nav button:last-child'] as const;

const textOf = (selector: string): string[] => {
  return all(selector)
    .map((element) => {
      return element.textContent;
    });
};

// The number of a step that is done is there still, clear, with the tick drawn over it.
const shownNumbers = (): string[] => {
  const numbers = all('.burni-steps__number')
    .map((number) => {
      return number.ariaHidden === 'true' ? '' : number.textContent;
    });

  return numbers;
};

// The first step, one between, and past the last.
const PLACES = [
  0,
  1,
  3,
] as const;

describe('a step', () => {
  it('looks done, current or still to come', async () => {
    await stage.draw(<Steps steps={STEPS} step={1} />);

    const marks = styles('.burni-steps__mark', 'background-color');
    const titles = styles('.burni-steps__title', 'color');
    const bars = styles('.burni-steps__separator', 'background-size');
    const numbers = shownNumbers();
    const ticks = styles('.burni-steps__mark path', 'stroke-dashoffset');
    const distinct = new Set(marks);

    expect(distinct.size).toBe(3);
    expect(titles[1]).not.toBe(titles[0]);
    expect(titles[2]).toBe(titles[0]);
    expect(bars).toHaveLength(2);
    expect(bars[0]).not.toBe(bars[1]);

    expect(numbers).toEqual([
      '',
      '2',
      '3',
    ]);

    expect(ticks).toEqual([
      '0px',
      '1px',
      '1px',
    ]);
  });

  it('is current on one tab only', async () => {
    await stage.draw(<Steps steps={STEPS} step={1} />);

    const current = all('.burni-steps__trigger')
      .map((trigger) => {
        return trigger.getAttribute('aria-current');
      });

    expect(current).toEqual([
      null,
      'step',
      null,
    ]);
  });

  it('has a note only when it was given one', async () => {
    await stage.draw(<Steps steps={STEPS} step={0} />);

    const notes = textOf('.burni-steps__note');

    expect(notes).toEqual(['A source']);
  });

  it('points like a control only when it can be jumped to', async () => {
    await stage.draw(<Steps steps={STEPS} step={0} />);

    const free = styles('.burni-steps__trigger', 'cursor');

    await stage.draw(
      <Steps
        steps={STEPS}
        step={0}
        linear
      />,
    );

    const linear = styles('.burni-steps__trigger', 'cursor');

    expect(free).not.toContain('default');

    expect(linear).toEqual([
      'default',
      'default',
      'default',
    ]);
  });
});

describe('the row of steps', () => {
  it('fills its width with equal bars, and the last step takes only its own', async () => {
    await stage.draw(<Steps steps={STEPS} step={0} />);

    const list = one('.burni-steps__list').getBoundingClientRect();
    const [first, second] = all('.burni-steps__separator')
      .map((bar) => {
        return bar.offsetWidth;
      });
    const last = all('.burni-steps__item').at(-1);
    const trigger = last?.querySelector('button');
    const gap = Math.abs((first ?? 0) - (second ?? 0));

    expect(first).toBeGreaterThan(100);
    expect(gap).toBeLessThanOrEqual(1);
    expect(last?.getBoundingClientRect().right).toBeCloseTo(list.right, 0);
    expect(last?.offsetWidth).toBe(trigger?.offsetWidth);
  });

  it('stands its steps in a column, each bar under the mark before it', async () => {
    await stage.draw(
      <Steps
        steps={STEPS}
        step={0}
        orientation="vertical"
      />,
    );

    const items = all('.burni-steps__item')
      .map((item) => {
        return item.getBoundingClientRect();
      });
    const lefts = new Set(items
      .map((item) => {
        return item.left;
      }));
    const mark = one('.burni-steps__mark').getBoundingClientRect();
    const bar = one('.burni-steps__separator').getBoundingClientRect();

    expect(lefts.size).toBe(1);
    expect(items[1]?.top).toBeGreaterThanOrEqual(items[0]?.bottom ?? Infinity);
    expect(bar.top).toBeGreaterThan(mark.bottom);
    expect(bar.width).toBe(2);
    expect(bar.height).toBe(14);
    expect(bar.left + (bar.width / 2)).toBeCloseTo(mark.left + (mark.width / 2), 0);
  });
});

describe('a reader from right to left', () => {
  it('sees each bar fill from the step it leaves', async () => {
    await stage.draw(<Material dir="rtl"><Steps steps={STEPS} step={1} /></Material>);

    const [rtl] = styles('.burni-steps__separator', 'background-position-x');

    await stage.draw(<Material key="ltr"><Steps steps={STEPS} step={1} /></Material>);

    const [ltr] = styles('.burni-steps__separator', 'background-position-x');

    expect(rtl).not.toBe(ltr);
    expect(ltr).toBe('0%');
  });
});

describe('the move from one step to the next', () => {
  it('fills the bar, draws the tick and brings the panel in from the side it stands on', async () => {
    await stage.draw(<Steps steps={STEPS} defaultStep={0} />);

    const running = (selector: string): string[] => {
      const animations = one(selector).getAnimations({ subtree: true });
      const names = animations
        .map((animation) => {
          return animation instanceof CSSTransition ? animation.transitionProperty : 'enter';
        });

      return names;
    };

    const panel = '.burni-steps__panel:not([hidden])';
    const atFirst = running(panel);

    await userEvent.click(one(NEXT));

    const bar = running('.burni-steps__separator');
    const tick = running('.burni-steps__mark');
    const [forward] = styles(panel, 'animation-name');
    const entering = running(panel);

    await userEvent.click(one(BACK));

    const [back] = styles(panel, 'animation-name');

    expect(atFirst).toEqual([]);
    expect(bar).toEqual(['background-size']);
    expect(tick).toContain('stroke-dashoffset');
    expect(entering).toEqual(['enter']);
    expect(back).not.toBe(forward);
  });
});

describe('the way on', () => {
  it('dims the end it has reached, and nothing between', async () => {
    const readings: string[] = [];

    for (const step of PLACES) {
      await stage.draw(
        <Steps
          key={step}
          steps={STEPS}
          step={step}
        />,
      );

      const [back] = styles(BACK, 'opacity');
      const [next] = styles(NEXT, 'opacity');

      readings.push(`${String(back)} ${String(next)}`);
    }

    expect(readings).toEqual([
      '0.45 1',
      '1 1',
      '1 0.45',
    ]);
  });

  it('leads with the way forward', async () => {
    await stage.draw(<Steps steps={STEPS} defaultStep={0} />);

    const variants = [BACK, NEXT]
      .map((selector) => {
        return one(selector).dataset.variant;
      });

    await userEvent.click(one(NEXT));

    const numbers = shownNumbers();

    expect(variants).toEqual(['ghost', 'primary']);

    expect(numbers).toEqual([
      '',
      '2',
      '3',
    ]);
  });
});
