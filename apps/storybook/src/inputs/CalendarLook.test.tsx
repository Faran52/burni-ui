import {
  Calendar,
  type CalendarProps,
  parseDate,
} from '@burni-ui/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import {
  createStage,
  one,
  still,
} from '../utils/lookUtils.ts';

const stage = createStage();

const FOURTH = parseDate('2026-03-04');
const SIXTH = parseDate('2026-03-06');
const TENTH = parseDate('2026-03-10');
const TWENTIETH = parseDate('2026-03-20');
const PICKED = [TENTH];
const RANGE = [FOURTH, SIXTH];

const draw = async (props: Partial<CalendarProps> = {}): Promise<void> => {
  await stage.draw(
    <Calendar
      label="Visit"
      timeZone="UTC"
      value={PICKED}
      onValueChange={vi.fn()}
      {...props}
    />,
  );
};

const cell = (day: string): HTMLElement => {
  return one(`.burni-calendar__cell[data-value="2026-03-${day}"]`);
};

const look = (element: Element | null, property: string): string => {
  return element === null ? 'nothing drawn' : getComputedStyle(element).getPropertyValue(property);
};

const band = (day: string, property: string): string => {
  const { parentElement } = cell(day);

  return look(parentElement, property);
};

// What a turn starts from, on the element that takes it.
const entering = (selector: string): string[] => {
  return one(selector)
    .getAnimations()
    .filter((animation) => {
      return !(animation instanceof CSSTransition);
    })
    .flatMap(({ effect }) => {
      return effect instanceof KeyframeEffect ? effect.getKeyframes() : [];
    })
    .map((frame) => {
      return String(frame.translate ?? frame.scale ?? '');
    })
    .filter(Boolean);
};

const press = async (selector: string): Promise<void> => {
  await userEvent.click(one(selector));
};

describe('Calendar', () => {
  it('slides a month in from its side, and stands still within one', async () => {
    const body = '.burni-calendar__table tbody';

    await draw();

    const atFirst = entering(body);

    cell('10')
      .focus();

    await userEvent.keyboard('{ArrowRight}');

    const within = entering(body);

    await press('[data-part="next-trigger"]');

    const next = entering(body);

    await still(body);
    await press('[data-part="prev-trigger"]');

    const previous = entering(body);

    expect(atFirst).toEqual([]);
    expect(within).toEqual([]);
    expect(next).toEqual(['72px', '0px']);
    expect(previous).toEqual(['-72px', '0px']);
  });

  it('moves the last month out in line with the one that comes in, then takes it away', async () => {
    await draw();
    await press('[data-part="next-trigger"]');

    const table = one('.burni-calendar__table');
    const [first] = one('.burni-calendar__last tbody').getAnimations();
    const [second] = one('.burni-calendar__table tbody').getAnimations();

    const slides = [first, second];

    for (const slide of slides) {
      slide?.pause();

      if (slide) {
        slide.currentTime = 210;
      }
    }

    const last = one('.burni-calendar__last tbody').getBoundingClientRect();
    const next = one('.burni-calendar__table tbody').getBoundingClientRect();
    const box = table.getBoundingClientRect();

    first?.play();
    second?.play();

    await expect.poll(() => {
      return document.querySelector('.burni-calendar__last');
    }).toBeNull();

    expect(last.left).toBeLessThan(box.left);
    expect(next.left - last.left).toBeCloseTo(72, 0);
    expect(last.top).toBeCloseTo(next.top, 0);
    expect(last.height).toBeCloseTo(next.height, 0);
  });

  it('zooms out to the months and back in to the days, and turns its chevron', async () => {
    const table = '.burni-calendar__table';

    await draw();
    await press('.burni-calendar__title');

    const out = entering(table);

    await still('.burni-calendar__title svg');

    const turned = look(one('.burni-calendar__title svg'), 'rotate');

    await press('.burni-calendar__cell[data-value="5"]');

    const back = entering(table);

    expect(out).toEqual(['1.04']);
    expect(turned).toBe('180deg');
    expect(back).toEqual(['0.96']);
  });

  it('keeps one size in every view', async () => {
    await draw();

    const calendar = one('.burni-calendar');
    const days = calendar.getBoundingClientRect();

    await userEvent.click(one('.burni-calendar__title'));

    await expect.poll(() => {
      return one('.burni-calendar__title').textContent;
    }).toBe('2026');

    const months = calendar.getBoundingClientRect();

    await userEvent.click(one('.burni-calendar__title'));

    await expect.poll(() => {
      return one('.burni-calendar__title').textContent;
    }).toBe('2020 - 2029');

    const years = calendar.getBoundingClientRect();

    expect(days.width).toBe(224);
    expect(months.width).toBe(days.width);
    expect(months.height).toBe(days.height);
    expect(years.height).toBe(days.height);
  });

  it('fills the day that is picked, and no other', async () => {
    await draw();

    const picked = look(cell('10'), 'background-color');
    const other = look(cell('11'), 'background-color');

    expect(picked).not.toBe(other);
    expect(other).toBe('rgba(0, 0, 0, 0)');
  });

  it('fills the month of the picked day, and no other', async () => {
    await draw();

    const filled = look(cell('10'), 'background-color');

    await userEvent.click(one('.burni-calendar__title'));

    const march = (): string => {
      const third = document.querySelector('.burni-calendar__cell[data-value="3"]');

      return look(third, 'background-color');
    };

    await expect.poll(march).toBe(filled);

    const may = look(one('.burni-calendar__cell[data-value="5"]'), 'background-color');

    expect(may).toBe('rgba(0, 0, 0, 0)');
  });

  it('joins the days of a range, rounded at its two ends', async () => {
    await draw({
      selectionMode: 'range',
      value: RANGE,
    });

    const inside = band('05', 'background-color');
    const outside = band('07', 'background-color');
    const start = band('04', 'border-top-left-radius');
    const middle = band('05', 'border-top-left-radius');
    const end = band('06', 'border-top-right-radius');

    expect(inside).not.toBe(outside);
    expect(start).not.toBe('0px');
    expect(middle).toBe('0px');
    expect(end).toBe(start);
  });

  it('previews the range up to the pointer', async () => {
    await draw({
      selectionMode: 'range',
      value: [],
      defaultFocusedValue: TENTH,
    });

    const before = band('08', 'background-color');

    await userEvent.click(cell('06'));

    await draw({
      selectionMode: 'range',
      value: [SIXTH],
    });

    await userEvent.hover(cell('10'));

    await expect.poll(() => {
      return band('08', 'background-color');
    }).not.toBe(before);
  });

  it('strikes out a day that is taken, and dims one past the limit', async () => {
    await draw({
      max: TWENTIETH,
      isDateUnavailable: (date) => {
        return date.day === SIXTH.day;
      },
    });

    const taken = look(cell('06'), 'text-decoration-line');
    const free = look(cell('05'), 'text-decoration-line');
    const past = look(cell('25'), 'color');
    const within = look(cell('05'), 'color');

    expect(taken).toBe('line-through');
    expect(free).toBe('none');
    expect(past).not.toBe(within);
  });

  it('answers a pointer only when it can be changed', async () => {
    await draw();

    const free = look(cell('12'), 'cursor');

    await draw({ readOnly: true });

    const held = look(cell('12'), 'cursor');

    await draw({ disabled: true });
    await still('.burni-calendar');

    const calendar = one('.burni-calendar');
    const opacity = look(calendar, 'opacity');

    expect(free).toBe('pointer');
    expect(held).toBe('default');
    expect(opacity).toBe('0.5');
  });

  it('rings the day the keyboard is on', async () => {
    await draw();

    const before = look(cell('11'), 'outline-style');

    cell('10')
      .focus();

    await userEvent.keyboard('{ArrowRight}');

    await expect.poll(() => {
      const next = cell('11');

      return look(next, 'outline-style');
    }).toBe('solid');

    expect(before).toBe('none');
  });
});
