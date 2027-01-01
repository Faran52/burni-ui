import { useEffect, useEffectEvent } from 'react';

interface ScrollAwayOptions {
  readonly active: boolean;
  // Another id is another control, watched afresh.
  readonly controlId: string | undefined;
  readonly onScrollAway: () => void;
}

// What a reader scrolls with.
const GESTURES = [
  'wheel',
  'touchmove',
  'pointerdown',
  'keydown',
] as const;

// A focus scrolls its control into view, and that scroll is not the reader's.
export const useScrollAway = ({
  active,
  controlId,
  onScrollAway,
}: ScrollAwayOptions): void => {
  const leave = useEffectEvent(onScrollAway);

  useEffect(() => {
    const control = document.getElementById(controlId ?? '');

    if (!active || control === null) {
      return undefined;
    }

    const controller = new AbortController();
    const options = {
      capture: true,
      passive: true,
      signal: controller.signal,
    };

    let byReader = !control.contains(document.activeElement);

    const takeOver = (): void => {
      byReader = true;
    };

    const follow = ({ target }: Event): void => {
      if (byReader && target instanceof Node && target.contains(control)) {
        leave();
      }
    };

    for (const gesture of GESTURES) {
      document.addEventListener(gesture, takeOver, options);
    }

    document.addEventListener('scroll', follow, options);

    return () => {
      controller.abort();
    };
  }, [active, controlId]);
};
