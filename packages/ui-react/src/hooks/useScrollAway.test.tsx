import {
  act,
  render,
  renderHook,
  screen,
} from '@testing-library/react';
import {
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

const fire = (type: string, target: EventTarget = document) => {
  act(() => {
    const event = new Event(type);

    target.dispatchEvent(event);
  });
};

const focusControl = () => {
  screen
    .getByText('Delete')
    .focus();
};

const watchScroll = () => {
  const onScrollAway = vi.fn();
  const { rerender } = render(<Watched active={false} onScrollAway={onScrollAway} />);

  const start = () => {
    rerender(<Watched onScrollAway={onScrollAway} />);
  };

  const stop = () => {
    rerender(<Watched active={false} onScrollAway={onScrollAway} />);
  };

  const watched = {
    onScrollAway,
    start,
    stop,
  };

  return watched;
};

const GESTURES = [
  'wheel',
  'touchmove',
  'pointerdown',
  'keydown',
];

it.each(GESTURES)('stays for the scroll of a focus, and leaves with one after a %s', (gesture) => {
  const { onScrollAway, start } = watchScroll();

  focusControl();
  start();
  fire('scroll');
  fire('scroll');

  expect(onScrollAway).not.toHaveBeenCalled();

  fire(gesture);
  fire('scroll');

  expect(onScrollAway).toHaveBeenCalledOnce();
});

it('leaves with any scroll when the control has no focus', () => {
  const { onScrollAway, start } = watchScroll();

  start();
  fire('scroll');

  expect(onScrollAway).toHaveBeenCalledOnce();
});

it('leaves only with a scroll that moves the control', () => {
  const { onScrollAway, start } = watchScroll();
  const other = document.createElement('div');

  document.body.append(other);

  start();
  fire('scroll', other);
  other.remove();

  expect(onScrollAway).not.toHaveBeenCalled();

  fire('scroll', document.body);

  expect(onScrollAway).toHaveBeenCalledOnce();
});

it('watches only while active', () => {
  const {
    onScrollAway,
    start,
    stop,
  } = watchScroll();

  fire('scroll');
  start();
  stop();
  fire('scroll');

  expect(onScrollAway).not.toHaveBeenCalled();
});

it('waits for a control it has not been given yet', () => {
  const onScrollAway = vi.fn();

  renderHook(() => {
    useScrollAway({
      active: true,
      controlId: undefined,
      onScrollAway,
    });
  });

  fire('scroll');

  expect(onScrollAway).not.toHaveBeenCalled();
});
