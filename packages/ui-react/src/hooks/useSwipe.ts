import {
  type RefObject,
  type TouchEvent,
  useEffect,
  useRef,
  type WheelEvent,
} from 'react';

interface SwipeOptions {
  // A finger or a wheel moved it across.
  readonly onTake: () => void;
  // It came to rest with no finger on it.
  readonly onSettle: () => void;
}

interface Swipe {
  readonly onTouchStart: (event: TouchEvent) => void;
  readonly onTouchMove: (event: TouchEvent) => void;
  readonly onTouchEnd: (event: TouchEvent) => void;
  readonly onTouchCancel: (event: TouchEvent) => void;
  readonly onWheel: (event: WheelEvent) => void;
  readonly onScrolled: () => void;
  // Something other than a hand moves it from here on.
  readonly forget: () => void;
}

const REST = 150;

const stop = (timerRef: RefObject<number | undefined>): void => {
  window.clearTimeout(timerRef.current);
};

const isOn = ({ currentTarget, touches }: TouchEvent): boolean => {
  return Array.from(touches)
    .some(({ target }) => {
      return target instanceof Node && currentTarget.contains(target);
    });
};

// Tells when a hand takes a sideways scroller, and when that has come to rest: never while a finger is still on it.
export const useSwipe = ({ onTake, onSettle }: SwipeOptions): Swipe => {
  const xRef = useRef(0);
  const yRef = useRef(0);
  const heldRef = useRef(false);
  const swipedRef = useRef(false);
  const timerRef = useRef<number>(undefined);

  useEffect(() => {
    return () => {
      stop(timerRef);
    };
  }, []);

  const rest = (): void => {
    stop(timerRef);
    timerRef.current = window.setTimeout(onSettle, REST);
  };

  const release = (event: TouchEvent): void => {
    if (!isOn(event)) {
      heldRef.current = false;
      swipedRef.current = true;
      rest();
    }
  };

  const swipe: Swipe = {
    onTouchStart: ({ touches }) => {
      stop(timerRef);
      heldRef.current = true;

      for (const { clientX, clientY } of Array.from(touches)) {
        xRef.current = clientX;
        yRef.current = clientY;
      }
    },
    onTouchMove: ({ touches }) => {
      for (const { clientX, clientY } of Array.from(touches)) {
        if (Math.abs(clientX - xRef.current) > Math.abs(clientY - yRef.current)) {
          onTake();
        }
      }
    },
    onTouchEnd: release,
    onTouchCancel: release,
    onWheel: ({ deltaX, deltaY }) => {
      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        onTake();
        swipedRef.current = true;
        rest();
      }
    },
    onScrolled: () => {
      if (swipedRef.current && !heldRef.current) {
        rest();
      }
    },
    forget: () => {
      stop(timerRef);
      swipedRef.current = false;
    },
  };

  return swipe;
};
