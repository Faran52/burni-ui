import {
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react';

export interface HeldKnobOptions {
  readonly checked: boolean;
  readonly disabled: boolean;
  readonly rtl: boolean;
  readonly onCross: (checked: boolean) => void;
}

export interface HeldKnob {
  readonly held: boolean;
  readonly onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  readonly onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  readonly onPointerUp: () => void;
  readonly onPointerCancel: () => void;
  readonly onClick: (event: MouseEvent<HTMLElement>) => void;
}

// Less than this is a press with an unsteady hand.
const SLOP = 4;
// A click is over before this, and slides the knob without turning it to glass.
const HOLD = 180;

// Zag presses a switch and has no drag for it.
export const useHeldKnob = ({
  checked,
  disabled,
  rtl,
  onCross,
}: HeldKnobOptions): HeldKnob => {
  const [held, setHeld] = useState(false);
  const pressedRef = useRef(false);
  const holdRef = useRef(0);
  const startRef = useRef(0);
  const draggedRef = useRef(false);

  useEffect(() => {
    return () => {
      window.clearTimeout(holdRef.current);
    };
  }, []);

  const letGo = (): void => {
    window.clearTimeout(holdRef.current);
    pressedRef.current = false;
    setHeld(false);
  };

  const shown = held && !disabled;

  const knob: HeldKnob = {
    held: shown,
    onPointerDown: ({
      button,
      clientX,
      currentTarget,
      pointerId,
    }) => {
      if (button !== 0) {
        return;
      }

      currentTarget.setPointerCapture(pointerId);
      startRef.current = clientX;
      draggedRef.current = false;
      pressedRef.current = true;
      window.clearTimeout(holdRef.current);

      holdRef.current = window.setTimeout(() => {
        setHeld(true);
      }, HOLD);
    },
    onPointerMove: ({ clientX, currentTarget }) => {
      if (!pressedRef.current) {
        return;
      }

      draggedRef.current ||= Math.abs(clientX - startRef.current) > SLOP;

      if (!draggedRef.current) {
        return;
      }

      setHeld(true);

      const { left, width } = currentTarget.getBoundingClientRect();
      const right = clientX > left + width / 2;
      const next = right !== rtl;

      if (next !== checked) {
        onCross(next);
      }
    },
    onPointerUp: letGo,
    onPointerCancel: letGo,
    // The click that ends a drag would turn it back.
    onClick: (event) => {
      if (draggedRef.current) {
        event.preventDefault();
      }

      draggedRef.current = false;
    },
  };

  return knob;
};
