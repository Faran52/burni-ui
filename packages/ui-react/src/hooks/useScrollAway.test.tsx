import {
  act,
  render,
  screen,
} from '@testing-library/react';
import {
  afterEach,
  expect,
  it,
  vi,
} from 'vitest';

import { useScrollAway } from './useScrollAway.ts';

import type { FC } from 'react';

interface WatchedProps {
  readonly active?: boolean;
  readonly onScrollAway: () => void;
}

const Watched: FC<WatchedProps> = ({ active = true, onScrollAway }) => {
  useScrollAway({
    active,
    controlId: 'control',
    onScrollAway,
  });

  return <button id="control" type="button">Delete</button>;
};

const SIDE = 40;

const stand = (left: number, top: number) => {
  const box = new DOMRect(left, top, SIDE, SIDE);

  vi.spyOn(HTMLButtonElement.prototype, 'getBoundingClientRect').mockReturnValue(box);
};

const fire = (type: string, target: EventTarget = document) => {
  act(() => {
    target.dispatchEvent(new Event(type));
  });
};

afterEach(() => {
  vi.restoreAllMocks();
});

const { innerWidth, innerHeight } = window;

it.each([
  {
    edge: 'top',
    left: 100,
    top: -SIDE,
  },
  {
    edge: 'left',
    left: -SIDE,
    top: 100,
  },
  {
    edge: 'bottom',
    left: 100,
    top: innerHeight,
  },
  {
    edge: 'right',
    left: innerWidth,
    top: 100,
  },
])('lets a scroll bring the control in from the $edge, and leaves with the next one', ({ left, top }) => {
  const onScrollAway = vi.fn();

  stand(left, top);
  render(<Watched onScrollAway={onScrollAway} />);

  stand(100, 100);
  fire('scroll');
  stand(100, 90);
  fire('scroll');
  fire('scrollend');

  expect(onScrollAway).not.toHaveBeenCalled();

  stand(100, 80);
  fire('scroll');

  expect(onScrollAway).toHaveBeenCalledOnce();
});

it.each([
  {
    way: 'up',
    left: 100,
    top: 90,
  },
  {
    way: 'aside',
    left: 90,
    top: 100,
  },
])('leaves when a scroll moves the control $way', ({ left, top }) => {
  const onScrollAway = vi.fn();

  stand(100, 100);
  render(<Watched onScrollAway={onScrollAway} />);
  stand(left, top);
  fire('scroll');

  expect(onScrollAway).toHaveBeenCalledOnce();
});

it('stays for a scroll that was over before it watched, or that moves something else', () => {
  const onScrollAway = vi.fn();

  stand(100, 100);
  render(<Watched onScrollAway={onScrollAway} />);
  fire('scroll');

  expect(onScrollAway).not.toHaveBeenCalled();
});

it('measures against the box that scrolled', () => {
  const onScrollAway = vi.fn();

  stand(100, 300);
  render(<Watched onScrollAway={onScrollAway} />);

  const scroller = screen.getByText('Delete').parentElement ?? document.body;

  vi.spyOn(scroller, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 200, 200));
  stand(100, 100);
  fire('scroll', scroller);

  expect(onScrollAway).not.toHaveBeenCalled();
});

it('watches only while active', () => {
  const onScrollAway = vi.fn();

  stand(100, 100);

  const { rerender } = render(<Watched active={false} onScrollAway={onScrollAway} />);

  stand(100, 90);
  fire('scroll');
  rerender(<Watched onScrollAway={onScrollAway} />);
  rerender(<Watched active={false} onScrollAway={onScrollAway} />);
  stand(100, 80);
  fire('scroll');

  expect(onScrollAway).not.toHaveBeenCalled();
});
