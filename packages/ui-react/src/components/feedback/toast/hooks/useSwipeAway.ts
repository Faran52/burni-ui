import {
  type PointerEvent,
  useRef,
  useState,
} from 'react';

export interface SwipeAway {
  readonly swiping: boolean;
  readonly onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  readonly onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  readonly onPointerUp: (event: PointerEvent<HTMLElement>) => void;
  readonly onPointerCancel: (event: PointerEvent<HTMLElement>) => void;
}

// Less than this is a press with an unsteady hand.
const SLOP = 4;
const ENOUGH = 64;
// What it still travels by itself once it is let go.
const ONWARD = 40;

const pull = (toast: HTMLElement, distance: number): void => {
  toast.style.setProperty('--burni-toast-pull', `${String(distance)}px`);
};

// Zag 1.50 has no swipe for a toast.
export const useSwipeAway = (onAway: () => void): SwipeAway => {
  const [swipedFrom, setSwipedFrom] = useState<number | null>(null);
  const startRef = useRef<number | null>(null);

  const swipe: SwipeAway = {
    swiping: swipedFrom !== null,
    // A mouse selects the text instead, and has the close button.
    onPointerDown: ({ clientX, pointerType }) => {
      startRef.current = pointerType === 'mouse' ? null : clientX;
    },
    onPointerMove: ({
      buttons,
      clientX,
      currentTarget,
      pointerId,
    }) => {
      // Let go outside, where nothing said so, it is not held any more.
      if (startRef.current === null || buttons === 0) {
        return;
      }

      const distance = clientX - startRef.current;

      if (swipedFrom === null && Math.abs(distance) <= SLOP) {
        return;
      }

      // Only now, or a press on a button inside would end on the toast.
      currentTarget.setPointerCapture(pointerId);
      setSwipedFrom(startRef.current);
      pull(currentTarget, distance);
    },
    onPointerUp: ({ clientX, currentTarget }) => {
      const distance = swipedFrom === null ? 0 : clientX - swipedFrom;
      const away = Math.abs(distance) >= ENOUGH;

      startRef.current = null;
      setSwipedFrom(null);
      pull(currentTarget, away ? distance + Math.sign(distance) * ONWARD : 0);

      if (away) {
        onAway();
      }
    },
    onPointerCancel: ({ currentTarget }) => {
      startRef.current = null;
      setSwipedFrom(null);
      pull(currentTarget, 0);
    },
  };

  return swipe;
};
