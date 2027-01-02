import { Material } from '@components/layout/material/Material.tsx';
import { CalendarDate, type DateValue } from '@internationalized/date';
import {
  act,
  render,
  screen,
} from '@testing-library/react';
import { TRAVEL_CLOCK } from '@utils/animationUtils.ts';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { useMonthSlide } from './useMonthSlide.ts';

import type { FC } from 'react';

interface MonthProps {
  readonly start: DateValue;
  readonly still?: boolean;
}

const TRAVEL = 72;
const DRAWN = { opacity: 1 };
const MAY = new CalendarDate(2026, 5, 1);
const JUNE = new CalendarDate(2026, 6, 1);
const JULY = new CalendarDate(2026, 7, 1);

const moved = vi.fn<(month: string | null, keyframes: unknown, clock: unknown) => void>();
let slides: Animation[] = [];

const Month: FC<MonthProps> = ({ start, still = false }) => {
  const {
    last,
    bodyRef,
    lastBodyRef,
  } = useMonthSlide(start, still);

  return (
    <table>
      <tbody
        ref={bodyRef}
        data-testid="month"
        style={DRAWN}
      >
        <tr><td>{String(start)}</td></tr>
      </tbody>
      {last && (
        <tbody
          key={String(last)}
          ref={lastBodyRef}
          data-testid="last"
        >
          <tr><td>{String(last)}</td></tr>
        </tbody>
      )}
    </table>
  );
};

const arrives = (month: DateValue, x: number): readonly unknown[] => {
  const keyframes = {
    opacity: [
      0,
      0,
      0.5,
      1,
    ],
    translate: [`${String(x)}px`, '0px'],
  };

  const call = [
    String(month),
    keyframes,
    TRAVEL_CLOCK,
  ];

  return call;
};

const leaves = (month: DateValue, x: number, from = 0, opacity = 1): readonly unknown[] => {
  const keyframes = {
    opacity: [
      opacity,
      0,
      0,
    ],
    translate: [`${String(from)}px`, `${String(x)}px`],
  };
  const clock = {
    ...TRAVEL_CLOCK,
    fill: 'forwards',
  };

  const call = [
    String(month),
    keyframes,
    clock,
  ];

  return call;
};

const finish = (slide: Animation | undefined): void => {
  act(() => {
    slide?.dispatchEvent(new Event('finish'));
  });
};

describe('useMonthSlide', () => {
  beforeEach(() => {
    slides = [];

    vi.spyOn(Element.prototype, 'animate')
      .mockImplementation(function animate(this: Element, keyframes, clock) {
        const slide = new Animation();

        moved(this.textContent, keyframes, clock);
        slides.push(slide);

        return slide;
      });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    moved.mockClear();
  });

  it.each([
    [
      'ltr',
      MAY,
      JUNE,
      TRAVEL,
    ],
    [
      'ltr',
      JUNE,
      MAY,
      -TRAVEL,
    ],
    [
      'rtl',
      MAY,
      JUNE,
      -TRAVEL,
    ],
    [
      'rtl',
      JUNE,
      MAY,
      TRAVEL,
    ],
  ] as const)('slides one month out with the next behind it, in %s from %s to %s', (dir, from, to, x) => {
    const { rerender } = render(<Material dir={dir}><Month start={from} /></Material>);
    const atFirst = moved.mock.calls.length;

    rerender(<Material dir={dir}><Month start={to} /></Material>);

    expect(atFirst).toBe(0);
    expect(moved.mock.calls).toEqual([arrives(to, x), leaves(from, -x)]);
  });

  it('takes the last month away once it is out', () => {
    const { rerender } = render(<Month start={MAY} />);

    rerender(<Month start={JUNE} />);

    const during = screen.getByTestId('last').textContent;

    finish(slides[1]);

    const after = screen.queryByTestId('last');

    expect(during).toBe(String(MAY));
    expect(after).toBeNull();
    expect(slides).toHaveLength(2);
  });

  it('sets out from where a turn in the middle of another finds it', () => {
    const { rerender } = render(<Month start={MAY} />);

    rerender(<Month start={JUNE} />);

    const { style } = screen.getByTestId('month');

    style.translate = '80px';
    style.opacity = '0.4';
    moved.mockClear();
    rerender(<Month start={JULY} />);

    expect(moved.mock.calls).toEqual([arrives(JULY, 80 + TRAVEL), leaves(JUNE, -TRAVEL, 80, 0.4)]);
  });

  it('keeps the month on its way out when one before it comes to its end', () => {
    const { rerender } = render(<Month start={MAY} />);

    rerender(<Month start={JUNE} />);

    const [, first] = slides;

    rerender(<Month start={JULY} />);
    finish(first);

    const { textContent } = screen.getByTestId('last');

    expect(textContent).toBe(String(JUNE));
    expect(slides).toHaveLength(4);
  });

  it('draws the same month again without a turn', () => {
    const { rerender } = render(<Month start={MAY} />);

    rerender(<Month start={new CalendarDate(2026, 5, 1)} />);

    expect(moved).not.toHaveBeenCalled();
  });

  it('simply shows the month when told to, or to a reader who asked for less motion', () => {
    const { rerender } = render(<Month start={MAY} />);

    rerender(<Month still start={JUNE} />);

    const query = window.matchMedia('all');

    vi.spyOn(query, 'matches', 'get').mockReturnValue(true);
    vi.spyOn(window, 'matchMedia').mockReturnValue(query);
    rerender(<Month start={JULY} />);

    const last = screen.queryByTestId('last');

    expect(last).toBeNull();
    expect(moved).not.toHaveBeenCalled();
  });
});
