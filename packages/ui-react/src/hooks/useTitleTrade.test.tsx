import {
  act,
  render,
  screen,
} from '@testing-library/react';
import {
  ARRIVING_OPACITY,
  LEAVING_CLOCK,
  TRAVEL_CLOCK,
} from '@utils/animationUtils.ts';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { useTitleTrade } from './useTitleTrade.ts';

import type { FC } from 'react';

interface TitleProps {
  readonly title: string;
  readonly still?: boolean;
}

const DRAWN = { opacity: 1 };
const LETTER = 10;

const moved = vi.fn<(part: string | undefined, keyframes: unknown, clock: unknown) => void>();
let trades: Animation[] = [];

const Title: FC<TitleProps> = ({ title, still = false }) => {
  const {
    last,
    holderRef,
    titleRef,
    lastRef,
  } = useTitleTrade(title, still);

  return (
    <div ref={holderRef} data-testid="holder">
      <span
        ref={titleRef}
        data-testid="title"
        style={DRAWN}
      >
        {title}
      </span>
      {last !== null && (
        <span
          key={last}
          ref={lastRef}
          data-testid="last"
        >
          {last}
        </span>
      )}
    </div>
  );
};

const traded = (from: number, to: number, opacity = 1): readonly unknown[] => {
  const width = { width: [`${String(from)}px`, `${String(to)}px`] };
  const arriving = { opacity: ARRIVING_OPACITY };
  const leaving = {
    opacity: [
      opacity,
      0,
      0,
    ],
  };
  const calls = [
    [
      'title',
      arriving,
      TRAVEL_CLOCK,
    ],
    [
      'last',
      leaving,
      LEAVING_CLOCK,
    ],
    [
      'holder',
      width,
      TRAVEL_CLOCK,
    ],
  ];

  return calls;
};

const finish = (trade: Animation | undefined): void => {
  act(() => {
    trade?.dispatchEvent(new Event('finish'));
  });
};

describe('useTitleTrade', () => {
  beforeEach(() => {
    trades = [];

    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get')
      .mockImplementation(function offsetWidth(this: HTMLElement) {
        return Number(this.dataset.width ?? this.innerText.length * LETTER);
      });

    vi.spyOn(Element.prototype, 'animate')
      .mockImplementation(function animate(this: Element, keyframes, clock) {
        const trade = new Animation();

        moved(this.getAttribute('data-testid') ?? undefined, keyframes, clock);
        trades.push(trade);

        return trade;
      });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    moved.mockClear();
  });

  it('fades one title into the next, as the width goes over', () => {
    const { rerender } = render(<Title title="May" />);
    const atFirst = moved.mock.calls.length;

    rerender(<Title title="June" />);

    const { textContent } = screen.getByTestId('last');

    expect(atFirst).toBe(0);
    expect(moved.mock.calls).toEqual(traded(30, 40));
    expect(textContent).toBe('May');
  });

  it('takes the last title away once it is out', () => {
    const { rerender } = render(<Title title="May" />);

    rerender(<Title title="June" />);
    finish(trades[1]);

    const last = screen.queryByTestId('last');

    expect(last).toBeNull();
    expect(trades).toHaveLength(3);
  });

  it('sets out from what is seen when one trade comes in the middle of another', () => {
    const { rerender } = render(<Title title="May" />);

    rerender(<Title title="June" />);

    const [, first] = trades;

    screen.getByTestId('title').style.opacity = '0.4';
    screen.getByTestId('holder').dataset.width = '35';
    moved.mockClear();
    rerender(<Title title="August" />);
    finish(first);

    const { textContent } = screen.getByTestId('last');

    expect(moved.mock.calls).toEqual(traded(35, 60, 0.4));
    expect(textContent).toBe('June');
  });

  it('simply shows the title when it is the same, when told to, or for less motion', () => {
    const { rerender } = render(<Title title="May" />);

    rerender(<Title title="May" />);
    rerender(<Title still title="June" />);

    const query = window.matchMedia('all');

    vi.spyOn(query, 'matches', 'get').mockReturnValue(true);
    vi.spyOn(window, 'matchMedia').mockReturnValue(query);
    rerender(<Title title="July" />);

    const last = screen.queryByTestId('last');

    expect(last).toBeNull();
    expect(moved).not.toHaveBeenCalled();
  });
});
