import {
  act,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { type FC, useState } from 'react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { useSweep } from './useSweep.ts';

interface DialProps {
  readonly value?: number | undefined;
  readonly rtl?: boolean;
  readonly taken?: boolean;
}

const drawn = vi.fn();

const Dial: FC<DialProps> = ({
  value = 0,
  rtl = false,
  taken = false,
}) => {
  drawn();

  const [dragging, setDragging] = useState(taken);
  const {
    turn,
    following,
    onPointerDownCapture,
  } = useSweep({
    dragging,
    value,
    rtl,
  });

  return (
    <div
      data-testid="dial"
      data-following={following}
      onPointerDownCapture={onPointerDownCapture}
      onPointerDown={() => {
        setDragging(true);
      }}
      onPointerUp={() => {
        setDragging(false);
      }}
    >
      <span
        role="slider"
        aria-label="Turn"
        aria-valuenow={value}
        tabIndex={0}
      />
      <output>{Math.round(turn)}</output>
    </div>
  );
};

// A face of 100 by 100 with its middle on 150, 250.
const place = (): HTMLElement => {
  const dial = screen.getByTestId('dial');

  vi.spyOn(dial, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 200, 100, 100));

  return dial;
};

const moveTo = (clientX: number, clientY: number): void => {
  act(() => {
    document.dispatchEvent(new PointerEvent('pointermove', { clientX, clientY }));
  });
};

const turned = (): string => {
  return screen.getByRole('status').textContent;
};

const followed = (): string | undefined => {
  return screen.getByTestId('dial').dataset.following;
};

describe('useSweep', () => {
  it.each([
    { values: [350, 10], turn: '370' },
    { values: [10, 350], turn: '-10' },
    { values: [0, 180], turn: '180' },
    { values: [
      0,
      120,
      240,
      0,
    ], turn: '360' },
  ])('goes the short way round through $values', ({ values, turn }) => {
    const [first, ...rest] = values;
    const { rerender } = render(<Dial value={first} />);

    for (const value of rest) {
      rerender(<Dial value={value} />);
    }

    const end = turned();

    expect(end).toBe(turn);
  });

  it.each([
    {
      at: 'above',
      x: 150,
      y: 210,
      turn: '0',
    },
    {
      at: 'right',
      x: 190,
      y: 250,
      turn: '90',
    },
    {
      at: 'below',
      x: 151,
      y: 290,
      turn: '179',
    },
    {
      at: 'left',
      x: 110,
      y: 250,
      turn: '-90',
    },
    {
      at: 'between',
      x: 180,
      y: 220,
      turn: '45',
    },
  ])('points at a press $at its middle', ({
    x,
    y,
    turn,
  }) => {
    render(<Dial />);
    fireEvent.pointerDown(place(), { clientX: x, clientY: y });

    const pressed = turned();
    const eased = followed();

    expect(pressed).toBe(turn);
    expect(eased).toBe('false');
  });

  it('turns the other way where the page reads right to left', () => {
    render(<Dial rtl />);
    fireEvent.pointerDown(place(), { clientX: 180, clientY: 220 });

    const pressed = turned();

    expect(pressed).toBe('-45');
  });

  it('follows the hand until it lets go, and then stands on its value', () => {
    render(<Dial value={45} />);

    const dial = place();

    moveTo(190, 250);
    const before = [turned(), followed()];

    fireEvent.pointerDown(dial, { clientX: 150, clientY: 210 });
    moveTo(190, 250);
    const held = [turned(), followed()];

    fireEvent.pointerUp(dial);
    const after = [turned(), followed()];

    moveTo(150, 210);
    const passing = [turned(), followed()];

    fireEvent.pointerDown(dial, { clientX: 150, clientY: 210 });
    const again = [turned(), followed()];

    expect(before).toEqual(['45', 'false']);
    expect(held).toEqual(['90', 'true']);
    expect(after).toEqual(['45', 'false']);
    expect(passing).toEqual(['45', 'false']);
    expect(again).toEqual(['0', 'false']);
  });

  it('keeps a knob taken by its edge under the same point of the hand', () => {
    render(<Dial value={30} />);
    place();
    fireEvent.pointerDown(screen.getByRole('slider'), { clientX: 180, clientY: 220 });

    const taken = turned();

    moveTo(190, 250);

    const held = turned();

    expect(taken).toBe('30');
    expect(held).toBe('75');
  });

  it('draws nothing again for a hand that passes while it is not held', () => {
    render(<Dial value={45} />);

    const dial = place();

    drawn.mockClear();
    moveTo(190, 250);
    expect(drawn).not.toHaveBeenCalled();

    fireEvent.pointerDown(dial, { clientX: 150, clientY: 210 });
    moveTo(190, 250);
    fireEvent.pointerUp(dial);
    drawn.mockClear();
    moveTo(150, 210);
    moveTo(190, 250);

    expect(drawn).not.toHaveBeenCalled();
  });

  it('is not led by a hand it has not felt yet', () => {
    render(<Dial value={20} taken />);

    const eased = followed();

    expect(eased).toBe('false');

    moveTo(100, 0);

    const led = turned();

    expect(led).toBe('90');
  });
});
