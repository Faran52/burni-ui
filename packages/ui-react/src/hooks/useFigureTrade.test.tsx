import { MetricCard } from '@components/data-display/metric-card/MetricCard.tsx';
import {
  act,
  render,
  screen,
} from '@testing-library/react';
import { TOGGLE_CLOCK } from '@utils/animationUtils.ts';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

const moved = vi.fn<(element: Element, keyframes: unknown, clock: unknown) => void>();

const RISING = [{
  opacity: 0,
  translate: '0 4px',
  offset: 0,
}];

describe('useFigureTrade', () => {
  beforeEach(() => {
    vi.spyOn(Element.prototype, 'animate')
      .mockImplementation(function animate(this: Element, keyframes, clock) {
        moved(this, keyframes, clock);

        return new Animation();
      });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    moved.mockClear();
  });

  it('brings in every figure but the first', () => {
    const { rerender } = render(<MetricCard label="Runs" value="12" />);

    expect(moved).not.toHaveBeenCalled();

    rerender(<MetricCard label="Runs" value="13" />);

    const figure = screen.getByText('13');

    expect(moved).toHaveBeenCalledExactlyOnceWith(figure, RISING, TOGGLE_CLOCK);

    rerender(<MetricCard label="Runs" value="12" />);

    expect(moved).toHaveBeenCalledTimes(2);
  });

  it('leaves a figure that stays alone', () => {
    const { rerender } = render(<MetricCard label="Runs" value="12" />);

    rerender(<MetricCard label="Runs today" value="12" />);

    expect(moved).not.toHaveBeenCalled();
  });

  it('only changes the figure while a reader asks for less motion', () => {
    const query = window.matchMedia('all');
    const matches = vi.spyOn(query, 'matches', 'get').mockReturnValue(true);

    vi.spyOn(window, 'matchMedia').mockReturnValue(query);

    const { rerender } = render(<MetricCard label="Runs" value="12" />);

    rerender(<MetricCard label="Runs" value="13" />);
    matches.mockReturnValue(false);

    act(() => {
      query.dispatchEvent(new Event('change'));
    });

    expect(moved).not.toHaveBeenCalled();

    rerender(<MetricCard label="Runs" value="14" />);

    expect(moved).toHaveBeenCalledTimes(1);
  });
});
