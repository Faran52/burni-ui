import { throttle } from 'es-toolkit';
import { useState } from 'react';

import type { PointerEvent } from 'react';

export interface ColumnResize {
  readonly resizing: string | undefined;
  readonly start: (key: string, event: PointerEvent<HTMLElement>) => void;
  readonly move: (event: PointerEvent<HTMLElement>) => void;
  readonly end: () => void;
}

// Below this a column is a sliver with an ellipsis in it, which is worse than a scrollbar.
const MIN_WIDTH_PX = 48;

// One report per frame at 60Hz. A pointermove fires far more often than that, and every one of
// them was a setState in the consumer.
const REPORT_MS = 16;

/**
 * Pointer-driven column resize.
 *
 * The width is written to the caller through `onResize` and comes back as `Column.width`, the same
 * shape sorting already has: the table reports the gesture, the caller owns the state. The handle
 * measures the header cell it sits in rather than tracking a delta from the pointer, because a
 * delta drifts the moment the table reflows mid-drag.
 *
 * Pointer capture rather than window listeners: capture retargets every later event to the handle,
 * so the drag survives the pointer outrunning a 9px target without anything to unsubscribe. The
 * listener form leaked all three handlers whenever the table unmounted mid-drag.
 */
export const useColumnResize = (
  onResize: ((key: string, width: number) => void)
    | undefined,
): ColumnResize => {
  const [drag, setDrag] = useState<{
    key: string;
    x: number;
    width: number;
  }
  | undefined>(undefined);
  const [report] = useState(() => {
    return throttle((fn: () => void) => {
      fn();
    }, REPORT_MS);
  });

  const start = (key: string, event: PointerEvent<HTMLElement>): void => {
    const cell = event.currentTarget.closest('th');

    if (onResize === undefined || cell === null) {
      return;
    }

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({
      key,
      x: event.clientX,
      width: cell.getBoundingClientRect().width,
    });
  };

  const move = (event: PointerEvent<HTMLElement>): void => {
    if (drag === undefined || onResize === undefined) {
      return;
    }

    const width = Math.max(MIN_WIDTH_PX, drag.width + (event.clientX - drag.x));

    report(() => {
      onResize(drag.key, width);
    });
  };

  const end = (): void => {
    report.cancel();
    setDrag(undefined);
  };

  return {
    resizing: drag?.key,
    start,
    move,
    end,
  };
};
