import { useRef, useState } from 'react';

import type { PointerEvent } from 'react';

export interface ColumnResize {
  readonly resizing: string | undefined;
  readonly start: (key: string, event: PointerEvent<HTMLElement>) => void;
}

// Below this a column is a sliver with an ellipsis in it, which is worse than a scrollbar.
const MIN_WIDTH_PX = 48;

/**
 * Pointer-driven column resize.
 *
 * The width is written to the caller through `onResize` and comes back as `Column.width`, the same
 * shape sorting already has: the table reports the gesture, the caller owns the state. The handle
 * measures the header cell it sits in rather than tracking a delta from the pointer, because a
 * delta drifts the moment the table reflows mid-drag.
 */
export const useColumnResize = (
  onResize: ((key: string, width: number) => void)
    | undefined,
): ColumnResize => {
  const [resizing, setResizing] = useState<string | undefined>(undefined);
  const fromRef = useRef({
    x: 0,
    width: 0,
  });

  const start = (key: string, event: PointerEvent<HTMLElement>): void => {
    if (onResize === undefined) {
      return;
    }

    const handle = event.currentTarget;
    const cell = handle.closest('th');

    if (cell === null) {
      return;
    }

    event.preventDefault();
    fromRef.current = {
      x: event.clientX,
      width: cell.getBoundingClientRect().width,
    };
    setResizing(key);

    const move = (moved: globalThis.PointerEvent): void => {
      const { x, width } = fromRef.current;

      onResize(key, Math.max(MIN_WIDTH_PX, width + (moved.clientX - x)));
    };

    const stop = (): void => {
      setResizing(undefined);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };

    // On the window rather than the handle: a 9px target loses the pointer the first time the
    // drag outruns the repaint, and the column stops following the hand.
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
  };

  return {
    resizing,
    start,
  };
};
