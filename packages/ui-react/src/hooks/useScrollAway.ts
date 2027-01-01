import { useEffect, useEffectEvent } from 'react';

interface ScrollAwayOptions {
  readonly active: boolean;
  // Another id is another control, watched afresh from where it stands.
  readonly controlId: string | undefined;
  readonly onScrollAway: () => void;
}

interface Box {
  readonly top: number;
  readonly left: number;
  readonly bottom: number;
  readonly right: number;
}

const frameOf = (scroller: EventTarget | null): Box => {
  if (scroller instanceof Element && scroller !== document.documentElement) {
    return scroller.getBoundingClientRect();
  }

  const viewport = {
    top: 0,
    left: 0,
    bottom: window.innerHeight,
    right: window.innerWidth,
  };

  return viewport;
};

const hiddenIn = (frame: Box, box: Box): number => {
  const sides = [
    frame.top - box.top,
    frame.left - box.left,
    box.bottom - frame.bottom,
    box.right - frame.right,
  ];

  return sides
    .reduce((sum, side) => {
      return sum + Math.max(0, side);
    }, 0);
};

// A focus scrolls its control into view, and the browser reports that scroll after the focus.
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

    let before = control.getBoundingClientRect();
    let revealing = false;

    const follow = ({ target }: Event): void => {
      const now = control.getBoundingClientRect();
      const moved = now.top !== before.top || now.left !== before.left;
      const frame = frameOf(target);

      revealing ||= hiddenIn(frame, now) < hiddenIn(frame, before);
      before = now;

      if (moved && !revealing) {
        leave();
      }
    };

    const settle = (): void => {
      revealing = false;
    };

    document.addEventListener('scroll', follow, options);
    document.addEventListener('scrollend', settle, options);

    return () => {
      controller.abort();
    };
  }, [active, controlId]);
};
