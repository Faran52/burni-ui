import {
  act,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { type FC, useState } from 'react';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { type HandPoint, useHand } from './useHand.ts';

interface FaceProps {
  readonly taken?: boolean;
  readonly onPoint?: (point: HandPoint) => void;
}

const pointed = vi.fn<(point: HandPoint) => void>();

const tellPointed = (point: HandPoint): void => {
  pointed(point);
};

const Face: FC<FaceProps> = ({ taken = false, onPoint = tellPointed }) => {
  const [dragging, setDragging] = useState(taken);
  const { turn, onPointerDownCapture } = useHand({
    dragging,
    angle: 30,
    onPoint,
  });

  return (
    <div
      data-testid="face"
      onPointerDownCapture={onPointerDownCapture}
      onPointerDown={() => {
        setDragging(true);
      }}
      onPointerUp={() => {
        setDragging(false);
      }}
    >
      <output>{Math.round(turn)}</output>
    </div>
  );
};

// A face 100 wide and 80 high, with its middle on 150, 240.
const place = (): HTMLElement => {
  const face = screen.getByTestId('face');

  vi.spyOn(face, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 200, 100, 80));

  return face;
};

const press = (clientX: number, clientY: number, button = 0): void => {
  const face = place();

  fireEvent.pointerDown(face, {
    button,
    clientX,
    clientY,
  });
};

const moveTo = (clientX: number, clientY: number): void => {
  act(() => {
    const move = new PointerEvent('pointermove', { clientX, clientY });

    document.dispatchEvent(move);
  });
};

const points = (): HandPoint[] => {
  return pointed.mock.calls
    .map(([{ angle, reach }]) => {
      const rounded = reach.toFixed(2);
      const point: HandPoint = {
        angle: Math.round(angle),
        reach: Number(rounded),
      };

      return point;
    });
};

describe('useHand', () => {
  afterEach(() => {
    pointed.mockClear();
  });

  it.each([
    [
      'top',
      150,
      190,
      0,
      1,
    ],
    [
      'right',
      200,
      240,
      90,
      1,
    ],
    [
      'bottom',
      150,
      265,
      180,
      0.5,
    ],
    [
      'left',
      140,
      240,
      270,
      0.2,
    ],
    [
      'top left',
      120,
      200,
      323,
      1,
    ],
  ] as const)('points at the %s as it is pressed there', (_, x, y, angle, reach) => {
    render(<Face />);
    press(x, y);

    const told = points();

    expect(told).toEqual([{ angle, reach }]);
  });

  it('points wherever the hand goes, until it is let go', () => {
    render(<Face />);
    moveTo(150, 190);
    press(150, 190);
    moveTo(200, 240);
    moveTo(150, 265);
    fireEvent.pointerUp(screen.getByTestId('face'));
    moveTo(100, 240);

    const told = points();

    expect(told).toEqual([
      { angle: 0, reach: 1 },
      { angle: 90, reach: 1 },
      { angle: 180, reach: 0.5 },
    ]);
  });

  it('turns with the hand', () => {
    render(<Face />);
    press(200, 240);

    const turned = screen.getByRole('status').textContent;

    expect(turned).toBe('90');
  });

  it('points at nothing under another button', () => {
    render(<Face />);
    press(200, 240, 2);

    expect(pointed).not.toHaveBeenCalled();
  });

  it('measures from the corner of the page when it was never pressed', () => {
    render(<Face taken />);
    moveTo(3, 4);

    const told = points();

    expect(told).toEqual([{ angle: 143, reach: 5 }]);
  });

  it('tells whoever listens by then', () => {
    const later = vi.fn();
    const { rerender } = render(<Face />);

    press(150, 190);
    pointed.mockClear();
    rerender(<Face onPoint={later} />);
    moveTo(200, 240);

    expect(pointed).not.toHaveBeenCalled();
    expect(later).toHaveBeenCalledExactlyOnceWith({ angle: 90, reach: 1 });
  });
});
