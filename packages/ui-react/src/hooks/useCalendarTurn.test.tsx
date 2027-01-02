import { Material } from '@components/layout/material/Material.tsx';
import { CalendarDate } from '@internationalized/date';
import { render } from '@testing-library/react';
import { TOGGLE_CLOCK } from '@utils/animationUtils.ts';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { type CalendarPlace, useCalendarTurn } from './useCalendarTurn.ts';

import type { FC } from 'react';

const moved = vi.fn<(tag: string, keyframes: unknown, clock: unknown) => void>();

const Calendar: FC<CalendarPlace> = (place) => {
  const { tableRef, titleRef } = useCalendarTurn(place);

  return (
    <>
      <span ref={titleRef}>{place.title}</span>
      <table ref={tableRef}>
        <thead><tr><th>Monday</th></tr></thead>
        <tbody />
      </table>
    </>
  );
};

const MAY: CalendarPlace = {
  view: 'day',
  title: 'May',
  start: new CalendarDate(2026, 5, 1),
  still: false,
};
const JUNE: CalendarPlace = {
  ...MAY,
  title: 'June',
  start: new CalendarDate(2026, 6, 1),
};
const YEAR: CalendarPlace = {
  ...MAY,
  view: 'month',
  title: '2026',
};
const NEXT_YEAR: CalendarPlace = {
  ...YEAR,
  title: '2027',
  start: new CalendarDate(2027, 1, 1),
};
const DECADE: CalendarPlace = {
  ...MAY,
  view: 'year',
  title: '2020 - 2029',
};

const turn = (from: CalendarPlace, to: CalendarPlace, dir: 'ltr' | 'rtl' = 'ltr'): void => {
  const { rerender } = render(<Material dir={dir}><Calendar {...from} /></Material>);

  rerender(<Material dir={dir}><Calendar {...to} /></Material>);
};

const entry = (tag: string, from: Keyframe): readonly unknown[] => {
  const keyframe = {
    opacity: 0,
    offset: 0,
    ...from,
  };
  const call = [
    tag,
    [keyframe],
    TOGGLE_CLOCK,
  ];

  return call;
};

describe('useCalendarTurn', () => {
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'animate')
      .mockImplementation(function animate(this: Element, keyframes, clock) {
        moved(this.localName, keyframes, clock);

        return new Animation();
      });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    moved.mockClear();
  });

  it.each([
    [
      'ltr',
      'on',
      YEAR,
      NEXT_YEAR,
      '10px',
    ],
    [
      'ltr',
      'back',
      NEXT_YEAR,
      YEAR,
      '-10px',
    ],
    [
      'rtl',
      'on',
      YEAR,
      NEXT_YEAR,
      '-10px',
    ],
    [
      'rtl',
      'back',
      NEXT_YEAR,
      YEAR,
      '10px',
    ],
  ] as const)('brings the months in from the side they lie on, %s and %s', (dir, _, from, to, translate) => {
    turn(from, to, dir);

    expect(moved.mock.calls).toEqual([entry('span', {}), entry('tbody', { translate })]);
  });

  it('leaves the days to their own slide', () => {
    turn(MAY, JUNE);

    expect(moved.mock.calls).toEqual([entry('span', {})]);
  });

  it.each([
    [
      'out to the months',
      MAY,
      YEAR,
      '1.04',
    ],
    [
      'out to the years',
      YEAR,
      DECADE,
      '1.04',
    ],
    [
      'out past the months',
      MAY,
      DECADE,
      '1.04',
    ],
    [
      'in to the months',
      DECADE,
      YEAR,
      '0.96',
    ],
    [
      'in to the days',
      YEAR,
      MAY,
      '0.96',
    ],
    [
      'in past the months',
      DECADE,
      MAY,
      '0.96',
    ],
  ])('comes nearer or goes further %s', (_, from, to, scale) => {
    turn(from, to);

    expect(moved.mock.calls).toEqual([entry('span', {}), entry('table', { scale })]);
  });

  it('measures each turn from the last one', () => {
    const { rerender } = render(<Calendar {...YEAR} />);

    rerender(<Calendar {...NEXT_YEAR} />);
    moved.mockClear();
    rerender(<Calendar {...YEAR} />);

    expect(moved.mock.calls).toEqual([entry('span', {}), entry('tbody', { translate: '-10px' })]);
  });

  it('stays where it is when its title does, or when told to', () => {
    turn(MAY, {
      ...JUNE,
      title: 'May',
    });

    turn(MAY, {
      ...JUNE,
      still: true,
    });

    expect(moved).not.toHaveBeenCalled();
  });

  it('stays where it is for a reader who asked for less motion', () => {
    const query = window.matchMedia('all');

    vi.spyOn(window, 'matchMedia').mockReturnValue(query);
    turn(MAY, JUNE);

    expect(moved).not.toHaveBeenCalled();
  });
});
