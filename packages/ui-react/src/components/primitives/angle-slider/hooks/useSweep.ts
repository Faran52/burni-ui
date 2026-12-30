import {
  type PointerEvent,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';

export interface SweepOptions {
  readonly dragging: boolean;
  // In degrees, on its step.
  readonly value: number;
  readonly rtl: boolean;
}

export interface Sweep {
  // In degrees, counted on past a full turn: from 350 to 10 is 20 on, not 340 back.
  readonly turn: number;
  // Moved by the hand, so nothing may ease it.
  readonly following: boolean;
  readonly onPointerDownCapture: (event: PointerEvent<HTMLElement>) => void;
}

interface Grip {
  readonly x: number;
  readonly y: number;
  readonly offset: number;
}

const FULL = 360;
const HALF = 180;

const AT_REST: Grip = {
  x: 0,
  y: 0,
  offset: 0,
};

const nearest = (turn: number, value: number): number => {
  const ahead = (((value - turn) % FULL) + FULL) % FULL;

  return turn + (ahead > HALF ? ahead - FULL : ahead);
};

// Zag moves the knob from step to step. In the hand it goes where the pointer goes, and only the value steps.
export const useSweep = ({
  dragging,
  value,
  rtl,
}: SweepOptions): Sweep => {
  const gripRef = useRef(AT_REST);
  const [turn, setTurn] = useState(value);
  const [moved, setMoved] = useState(false);
  const settled = nearest(turn, value);

  if (!dragging && settled !== turn) {
    setTurn(settled);
  }

  const angleAt = (x: number, y: number): number => {
    const { x: middle, y: centre } = gripRef.current;
    const angle = Math.atan2(x - middle, centre - y) * HALF / Math.PI;

    return rtl ? -angle : angle;
  };

  const follow = (x: number, y: number): void => {
    const angle = angleAt(x, y) - gripRef.current.offset;

    setTurn((last) => {
      return nearest(last, angle);
    });
  };

  const onDrag = useEffectEvent((x: number, y: number) => {
    follow(x, y);
    setMoved(true);
  });

  // Kept for the whole drag: a listener taken off and put back while a move is handled misses it.
  useEffect(() => {
    if (!dragging) {
      return;
    }

    const onMove = ({ clientX, clientY }: globalThis.PointerEvent): void => {
      onDrag(clientX, clientY);
    };

    document.addEventListener('pointermove', onMove);

    return () => {
      document.removeEventListener('pointermove', onMove);
    };
  }, [dragging]);

  const sweep: Sweep = {
    turn: dragging ? turn : settled,
    following: dragging && moved,
    onPointerDownCapture: ({
      clientX,
      clientY,
      currentTarget,
      target,
    }) => {
      const {
        left,
        top,
        width,
        height,
      } = currentTarget.getBoundingClientRect();
      const middle = {
        x: left + width / 2,
        y: top + height / 2,
        offset: 0,
      };

      gripRef.current = middle;

      // Taken by its edge, the knob stays under the same point of the hand.
      const onKnob = target instanceof Element && target.closest('[role="slider"]') !== null;

      gripRef.current = {
        ...middle,
        offset: onKnob ? angleAt(clientX, clientY) - value : 0,
      };

      setMoved(false);
      follow(clientX, clientY);
    },
  };

  return sweep;
};
