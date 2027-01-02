import {
  act,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { useSwipe } from './useSwipe.ts';

import type { FC } from 'react';

const REST = 150;

const onTake = vi.fn<() => void>();
const onSettle = vi.fn<() => void>();

const Track: FC = () => {
  const { forget, ...handlers } = useSwipe({
    onTake,
    onSettle,
  });

  return (
    <>
      <div data-testid="track" {...handlers}>
        <p>Slide</p>
      </div>
      <button type="button" onClick={forget}>Next</button>
    </>
  );
};

const track = (): HTMLElement => {
  return screen.getByTestId('track');
};

const slide = (): HTMLElement => {
  return screen.getByText('Slide');
};

const next = (): HTMLElement => {
  return screen.getByRole('button');
};

const at = (target: Element, clientX = 0, clientY = 0): Touch => {
  return new Touch({
    identifier: 0,
    target,
    clientX,
    clientY,
  });
};

const down = (): void => {
  const touch = at(slide(), 200, 100);

  fireEvent.touchStart(slide(), { touches: [touch] });
};

const move = (): void => {
  const touch = at(slide(), 140, 100);

  fireEvent.touchMove(slide(), { touches: [touch] });
};

const lift = (): void => {
  fireEvent.touchEnd(slide(), { touches: [] });
};

const swipe = (): void => {
  down();
  move();
  lift();
};

const stopScroll = (): void => {
  fireEvent(track(), new Event('scrollend'));
};

const pass = (time: number): void => {
  act(() => {
    vi.advanceTimersByTime(time);
  });
};

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('useSwipe', () => {
  it.each([
    [
      -60,
      50,
      1,
    ],
    [
      60,
      -50,
      1,
    ],
    [
      50,
      -60,
      0,
    ],
    [
      -50,
      60,
      0,
    ],
    [
      60,
      60,
      0,
    ],
  ])('takes a finger that went %i across and %i down for a swipe, or not', (across, along, times) => {
    render(<Track />);
    down();

    const touch = at(slide(), 200 + across, 100 + along);

    fireEvent.touchMove(slide(), { touches: [touch] });

    expect(onTake).toHaveBeenCalledTimes(times);
  });

  it.each([
    [
      60,
      -50,
      1,
    ],
    [
      -60,
      50,
      1,
    ],
    [
      50,
      60,
      0,
    ],
    [
      60,
      60,
      0,
    ],
  ])('takes a wheel of %i across and %i down for a swipe, or not', (deltaX, deltaY, times) => {
    render(<Track />);

    fireEvent.wheel(slide(), {
      deltaX,
      deltaY,
    });

    stopScroll();

    expect(onTake).toHaveBeenCalledTimes(times);
    expect(onSettle).toHaveBeenCalledTimes(times);
  });

  it('settles at each end of a scroll that a finger began', () => {
    render(<Track />);
    swipe();
    fireEvent.scroll(track());
    pass(REST * 2);

    expect(onSettle).not.toHaveBeenCalled();

    stopScroll();
    stopScroll();

    expect(onSettle).toHaveBeenCalledTimes(2);
  });

  it('leaves a scroll alone that no hand began', () => {
    render(<Track />);
    down();
    lift();
    stopScroll();

    expect(onSettle).not.toHaveBeenCalled();
  });

  it('forgets a swipe when something else moves it', () => {
    render(<Track />);
    swipe();
    fireEvent.click(next());
    stopScroll();

    expect(onSettle).not.toHaveBeenCalled();
  });

  describe('in a browser without scrollend', () => {
    beforeEach(() => {
      const older = new Proxy(window, {
        has: (target, name) => {
          return name !== 'onscrollend' && name in target;
        },
      });

      vi.stubGlobal('window', older);
    });

    it('never settles under a finger, however long it rests', () => {
      render(<Track />);
      down();
      move();
      fireEvent.scroll(track());
      pass(REST * 10);

      expect(onSettle).not.toHaveBeenCalled();
    });

    it.each(['touchEnd', 'touchCancel'] as const)('settles once after %s, scrolled or not', (end) => {
      render(<Track />);
      down();
      move();
      fireEvent[end](slide(), { touches: [] });
      pass(REST - 1);

      expect(onSettle).not.toHaveBeenCalled();

      pass(REST);

      expect(onSettle).toHaveBeenCalledOnce();
    });

    it('waits for the scroll that goes on after the finger lifted', () => {
      render(<Track />);
      swipe();
      pass(REST - 1);
      fireEvent.scroll(track());
      pass(REST - 1);

      expect(onSettle).not.toHaveBeenCalled();

      pass(1);

      expect(onSettle).toHaveBeenCalledOnce();
    });

    it('settles after a wheel that no finger came before', () => {
      render(<Track />);
      fireEvent.wheel(slide(), { deltaX: 60 });
      fireEvent.scroll(track());
      pass(REST);

      expect(onSettle).toHaveBeenCalledOnce();
    });

    it('waits for a second touch to lift', () => {
      render(<Track />);
      swipe();
      pass(REST - 1);
      down();
      fireEvent.scroll(track());
      pass(REST * 2);

      expect(onSettle).not.toHaveBeenCalled();

      lift();
      pass(REST);

      expect(onSettle).toHaveBeenCalledOnce();
    });

    it('waits for the last finger on it, and for none elsewhere', () => {
      render(<Track />);

      const elsewhere = at(next());
      const on = at(slide());

      down();
      move();
      fireEvent.touchEnd(slide(), { touches: [elsewhere, on] });
      pass(REST * 2);

      expect(onSettle).not.toHaveBeenCalled();

      fireEvent.touchEnd(slide(), { touches: [elsewhere] });
      pass(REST);

      expect(onSettle).toHaveBeenCalledOnce();
    });

    it('settles nothing once it is gone', () => {
      const { unmount } = render(<Track />);

      swipe();
      unmount();
      pass(REST);

      expect(onSettle).not.toHaveBeenCalled();
    });
  });
});
