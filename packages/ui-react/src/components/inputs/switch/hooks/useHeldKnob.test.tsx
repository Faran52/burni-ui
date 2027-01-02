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

import { useHeldKnob } from './useHeldKnob.ts';

import type { FC } from 'react';

interface KnobProps {
  readonly checked?: boolean;
  readonly rtl?: boolean;
}

const onCross = vi.fn();

const Knob: FC<KnobProps> = ({ checked = false, rtl = false }) => {
  const { held, ...handlers } = useHeldKnob({
    checked,
    disabled: false,
    rtl,
    onCross,
  });

  return <button type="button" {...handlers}>{held ? 'Held' : 'Free'}</button>;
};

// A track from 100 to 140, with its middle on 120.
const place = (): HTMLElement => {
  const knob = screen.getByRole('button');

  vi.spyOn(knob, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 0, 40, 20));

  return knob;
};

describe('useHeldKnob', () => {
  beforeEach(() => {
    onCross.mockClear();
  });

  it.each([
    {
      checked: false,
      rtl: false,
      from: 105,
      to: 121,
      crossed: [[true]],
    },
    {
      checked: false,
      rtl: false,
      from: 105,
      to: 120,
      crossed: [],
    },
    {
      checked: true,
      rtl: false,
      from: 135,
      to: 120,
      crossed: [[false]],
    },
    {
      checked: true,
      rtl: false,
      from: 135,
      to: 125,
      crossed: [],
    },
    {
      checked: false,
      rtl: true,
      from: 135,
      to: 119,
      crossed: [[true]],
    },
    {
      checked: true,
      rtl: true,
      from: 105,
      to: 121,
      crossed: [[false]],
    },
  ])('reports $crossed from $from to $to, checked: $checked, rtl: $rtl', ({
    checked,
    rtl,
    from,
    to,
    crossed,
  }) => {
    render(<Knob checked={checked} rtl={rtl} />);

    const knob = place();

    fireEvent.pointerDown(knob, { button: 0, clientX: from });
    fireEvent.pointerMove(knob, { clientX: to });

    expect(onCross.mock.calls).toEqual(crossed);
  });

  it('takes a move of four pixels for an unsteady hand', () => {
    render(<Knob />);

    const knob = place();

    fireEvent.pointerDown(knob, { button: 0, clientX: 118 });
    fireEvent.pointerMove(knob, { clientX: 122 });

    expect(knob.textContent).toBe('Free');
    expect(onCross).not.toHaveBeenCalled();
  });

  it('does not follow a pointer that has not pressed it, pressed it with another button or let go', () => {
    render(<Knob />);

    const knob = place();

    fireEvent.pointerMove(knob, { clientX: 130 });
    fireEvent.pointerDown(knob, { button: 2, clientX: 105 });
    fireEvent.pointerMove(knob, { clientX: 130 });
    fireEvent.pointerDown(knob, { button: 0, clientX: 105 });
    fireEvent.pointerUp(knob);
    fireEvent.pointerMove(knob, { clientX: 130 });

    expect(knob.textContent).toBe('Free');
    expect(onCross).not.toHaveBeenCalled();
  });

  it('stops waiting for the hold when it goes away under the press', () => {
    vi.useFakeTimers();

    const { unmount } = render(<Knob />);

    fireEvent.pointerDown(place());

    const waiting = vi.getTimerCount();

    unmount();

    const left = vi.getTimerCount();

    vi.useRealTimers();

    expect(waiting).toBe(1);
    expect(left).toBe(0);
  });

  it('stops only the click that ends a drag', () => {
    render(<Knob />);

    const knob = place();

    // `fireEvent` says whether the browser would go on with the event.
    const first = fireEvent.click(knob);

    fireEvent.pointerDown(knob, { button: 0, clientX: 105 });
    fireEvent.pointerMove(knob, { clientX: 130 });
    fireEvent.pointerUp(knob);

    const ending = fireEvent.click(knob);
    const next = fireEvent.click(knob);

    expect(first).toBe(true);
    expect(ending).toBe(false);
    expect(next).toBe(true);
  });
});
