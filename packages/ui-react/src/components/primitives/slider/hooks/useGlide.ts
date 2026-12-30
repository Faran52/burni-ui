import {
  type PointerEvent,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from 'react';

export interface GlideOptions {
  readonly dragging: boolean;
  // Where the value stands, from 0 at the start of the rail to 1 at its end.
  readonly along: number;
  // How far inside the ends of the rail the middle of the knob stops.
  readonly inset: number;
  readonly rtl: boolean;
}

export interface Glide {
  readonly along: number;
  // Moved by the hand, so nothing may ease it.
  readonly following: boolean;
  readonly onPointerDownCapture: (event: PointerEvent<HTMLElement>) => void;
}

interface Grip {
  readonly start: number;
  readonly length: number;
}

interface Hand {
  readonly along: number;
  readonly moved: boolean;
}

const AT_REST: Grip = {
  start: 0,
  length: 1,
};

// Zag moves the knob from step to step. In the hand it goes where the pointer goes, and only the value steps.
export const useGlide = ({
  dragging,
  along,
  inset,
  rtl,
}: GlideOptions): Glide => {
  const gripRef = useRef(AT_REST);
  const [hand, setHand] = useState<Hand>({
    along,
    moved: false,
  });

  const follow = (x: number, moved: boolean): void => {
    const { start, length } = gripRef.current;
    const share = Math.min(1, Math.max(0, (x - start) / length));

    setHand({
      along: rtl ? 1 - share : share,
      moved,
    });
  };

  const onDrag = useEffectEvent((x: number) => {
    follow(x, true);
  });

  // Kept for the whole drag: a listener taken off and put back while a move is handled misses it.
  useEffect(() => {
    if (!dragging) {
      return;
    }

    const onMove = ({ clientX }: globalThis.PointerEvent): void => {
      onDrag(clientX);
    };

    document.addEventListener('pointermove', onMove);

    return () => {
      document.removeEventListener('pointermove', onMove);
    };
  }, [dragging]);

  const glide: Glide = {
    along: dragging ? hand.along : along,
    following: dragging && hand.moved,
    onPointerDownCapture: ({
      clientX,
      currentTarget,
      target,
    }) => {
      const { left, width } = currentTarget.getBoundingClientRect();
      const onKnob = target instanceof Element && target.closest('[role="slider"]') !== null;
      // Taken by its edge, the knob stays under the same point of the hand.
      const reading = rtl ? 1 - along : along;
      const middle = left + inset + reading * (width - inset * 2);
      const offset = onKnob ? clientX - middle : 0;

      gripRef.current = {
        start: left + inset + offset,
        length: width - inset * 2,
      };

      follow(clientX, false);
    },
  };

  return glide;
};
