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

import { useGlide } from './useGlide.ts';

interface RailProps {
  readonly value?: number | undefined;
  readonly rtl?: boolean;
  readonly taken?: boolean;
}

const drawn = vi.fn();

const Rail: FC<RailProps> = ({
  value = 0,
  rtl = false,
  taken = false,
}) => {
  drawn();

  const [dragging, setDragging] = useState(taken);
  const {
    along,
    following,
    onPointerDownCapture,
  } = useGlide({
    dragging,
    along: value,
    inset: 10,
    rtl,
  });

  return (
    <div
      data-testid="rail"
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
        aria-label="Volume"
        aria-valuenow={value}
        tabIndex={0}
      />
      <output>{along.toFixed(2)}</output>
    </div>
  );
};

// The middle of the knob goes from 110 to 210.
const place = (): HTMLElement => {
  const rail = screen.getByTestId('rail');

  vi.spyOn(rail, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 200, 120, 20));

  return rail;
};

const moveTo = (clientX: number): void => {
  act(() => {
    document.dispatchEvent(new PointerEvent('pointermove', { clientX }));
  });
};

const stood = (): string => {
  return screen.getByRole('status').textContent;
};

const followed = (): string | undefined => {
  return screen.getByTestId('rail').dataset.following;
};

describe('useGlide', () => {
  it.each([
    { x: 110, along: '0.00' },
    { x: 130, along: '0.20' },
    { x: 210, along: '1.00' },
    { x: 102, along: '0.00' },
    { x: 218, along: '1.00' },
  ])('goes to $along for a press on $x', ({ x, along }) => {
    render(<Rail value={0.5} />);
    fireEvent.pointerDown(place(), { clientX: x });

    const pressed = stood();
    const eased = followed();

    expect(pressed).toBe(along);
    expect(eased).toBe('false');
  });

  it('follows the hand until it lets go, and then stands on its value', () => {
    render(<Rail value={0.5} />);

    const rail = place();

    moveTo(130);
    const before = [stood(), followed()];

    fireEvent.pointerDown(rail, { clientX: 120 });
    moveTo(130);
    const held = [stood(), followed()];

    fireEvent.pointerUp(rail);
    const after = [stood(), followed()];

    moveTo(200);
    fireEvent.pointerDown(rail, { clientX: 120 });
    const again = [stood(), followed()];

    expect(before).toEqual(['0.50', 'false']);
    expect(held).toEqual(['0.20', 'true']);
    expect(after).toEqual(['0.50', 'false']);
    expect(again).toEqual(['0.10', 'false']);
  });

  it.each([
    {
      way: 'left to right',
      rtl: false,
      edge: 135,
      on: 145,
      end: '0.30',
    },
    {
      way: 'right to left',
      rtl: true,
      edge: 195,
      on: 185,
      end: '0.30',
    },
  ])('keeps a knob taken by its edge under the hand, $way', ({
    rtl,
    edge,
    on,
    end,
  }) => {
    render(<Rail value={0.2} rtl={rtl} />);
    place();
    fireEvent.pointerDown(screen.getByRole('slider'), { clientX: edge });

    const taken = stood();

    moveTo(on);

    const held = stood();

    expect(taken).toBe('0.20');
    expect(held).toBe(end);
  });

  it('draws nothing again for a hand that passes while it is not held', () => {
    render(<Rail value={0.5} />);

    const rail = place();

    drawn.mockClear();
    moveTo(130);
    expect(drawn).not.toHaveBeenCalled();

    fireEvent.pointerDown(rail, { clientX: 120 });
    moveTo(130);
    fireEvent.pointerUp(rail);
    drawn.mockClear();
    moveTo(200);
    moveTo(130);

    expect(drawn).not.toHaveBeenCalled();
  });

  it('stands on its value under a hand it has not felt yet', () => {
    render(<Rail value={0.5} taken />);

    const reading = [stood(), followed()];

    expect(reading).toEqual(['0.50', 'false']);

    moveTo(300);

    const led = stood();

    expect(led).toBe('1.00');
  });
});
