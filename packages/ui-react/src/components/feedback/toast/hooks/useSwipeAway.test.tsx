import {
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { useSwipeAway } from './useSwipeAway.ts';

import type { FC } from 'react';

interface Seen {
  readonly swiping: boolean;
  readonly pull: string;
}

const onAway = vi.fn();

const Toast: FC = () => {
  const { swiping, ...handlers } = useSwipeAway(onAway);

  return <p {...handlers}>{swiping ? 'Swiping' : 'Still'}</p>;
};

const FINGER = { pointerId: 1, pointerType: 'touch' };

const seen = (): Seen => {
  const toast = screen.getByText(/Swiping|Still/);
  const reading = {
    swiping: toast.textContent === 'Swiping',
    pull: toast.style.getPropertyValue('--burni-toast-pull'),
  };

  return reading;
};

const down = (clientX: number, more: object = FINGER): void => {
  fireEvent.pointerDown(screen.getByText('Still'), { ...more, clientX });
};

const move = (clientX: number, more: object = FINGER): void => {
  fireEvent.pointerMove(screen.getByText(/Swiping|Still/), {
    buttons: 1,
    ...more,
    clientX,
  });
};

const up = (clientX: number): void => {
  fireEvent.pointerUp(screen.getByText(/Swiping|Still/), { ...FINGER, clientX });
};

const STILL = { swiping: false, pull: '' };
const BACK = { swiping: false, pull: '0px' };

describe('useSwipeAway', () => {
  beforeEach(() => {
    onAway.mockClear();
    render(<Toast />);
  });

  it('follows a finger once it has moved further than an unsteady hand', () => {
    down(100);
    move(104);
    const unsteady = seen();

    move(105);
    const swiped = seen();

    move(102);
    const near = seen();

    expect(unsteady).toEqual(STILL);
    expect(swiped).toEqual({ swiping: true, pull: '5px' });
    expect(near).toEqual({ swiping: true, pull: '2px' });
  });

  it.each([
    {
      way: 'right',
      end: 164,
      pull: '104px',
    },
    {
      way: 'left',
      end: 36,
      pull: '-104px',
    },
  ])('goes on to the $way by itself when it is let go far enough', ({ end, pull }) => {
    down(100);
    move(end);
    up(end);

    const gone = seen();

    expect(gone).toEqual({ swiping: false, pull });
    expect(onAway).toHaveBeenCalledOnce();
  });

  it('comes back when it is let go too soon', () => {
    down(100);
    move(163);
    up(163);

    const back = seen();

    expect(back).toEqual(BACK);
    expect(onAway).not.toHaveBeenCalled();
  });

  it('comes back when the browser takes the finger over', () => {
    down(100);
    move(190);
    fireEvent.pointerCancel(screen.getByText('Swiping'), FINGER);
    const back = seen();

    move(190);
    const after = seen();

    expect(back).toEqual(BACK);
    expect(after).toEqual(BACK);
    expect(onAway).not.toHaveBeenCalled();
  });

  it('stays for a press that did not move, wherever it was', () => {
    down(100);
    up(100);
    const pressed = seen();

    move(190);
    const after = seen();

    expect(pressed).toEqual(BACK);
    expect(after).toEqual(BACK);
    expect(onAway).not.toHaveBeenCalled();
  });

  it('leaves a mouse to select the text', () => {
    down(100, { ...FINGER, pointerType: 'mouse' });
    move(190);

    const selected = seen();

    expect(selected).toEqual(STILL);
  });

  it('does not follow a finger that never pressed it, or was let go outside', () => {
    move(190);
    const passing = seen();

    down(100);
    move(190, { ...FINGER, buttons: 0 });
    const outside = seen();

    expect(passing).toEqual(STILL);
    expect(outside).toEqual(STILL);
  });
});
