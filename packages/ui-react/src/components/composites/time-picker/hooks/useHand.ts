import { type Sweep, useSweep } from '@primitives/angle-slider/hooks/useSweep.ts';
import {
  type PointerEvent,
  useEffect,
  useEffectEvent,
  useRef,
} from 'react';

export interface HandPoint {
  // In degrees from the top, clockwise.
  readonly angle: number;
  // From the middle, where 1 is the edge.
  readonly reach: number;
}

export interface HandOptions {
  readonly dragging: boolean;
  // Where the hand rests, in degrees.
  readonly angle: number;
  readonly onPoint: (point: HandPoint) => void;
}

interface Circle {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

const FULL = 360;
const NOWHERE: Circle = {
  x: 0,
  y: 0,
  radius: 1,
};

// Zag's angle slider reports an angle and not how far out the pointer is, which is what tells one ring from the other.
export const useHand = ({
  dragging,
  angle,
  onPoint,
}: HandOptions): Sweep => {
  const circleRef = useRef(NOWHERE);
  const sweep = useSweep({
    dragging,
    value: angle,
    rtl: false,
  });

  const point = (clientX: number, clientY: number): void => {
    const {
      x,
      y,
      radius,
    } = circleRef.current;
    const across = clientX - x;
    const up = y - clientY;

    onPoint({
      angle: (Math.atan2(across, up) * FULL / (2 * Math.PI) + FULL) % FULL,
      reach: Math.hypot(across, up) / radius,
    });
  };

  const onDrag = useEffectEvent(point);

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

  const hand: Sweep = {
    ...sweep,
    onPointerDownCapture: (event: PointerEvent<HTMLElement>) => {
      sweep.onPointerDownCapture(event);

      if (event.button === 0) {
        const {
          left,
          top,
          width,
          height,
        } = event.currentTarget.getBoundingClientRect();

        circleRef.current = {
          x: left + width / 2,
          y: top + height / 2,
          radius: width / 2,
        };

        point(event.clientX, event.clientY);
      }
    },
  };

  return hand;
};
