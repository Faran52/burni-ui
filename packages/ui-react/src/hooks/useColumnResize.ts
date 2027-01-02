import { invariant, throttle } from 'es-toolkit';
import {
  type PointerEvent,
  useEffect,
  useState,
} from 'react';

interface Drag {
  readonly key: string;
  readonly x: number;
  readonly width: number;
  // Takes what to run, so that a report goes to the handler of the latest render.
  readonly report: ReturnType<typeof throttle<(send: () => void) => void>>;
}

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

// Pointer-driven column resize.
export const useColumnResize = (
  onResize: ((key: string, width: number) => void)
    | undefined,
): ColumnResize | undefined => {
  const [drag, setDrag] = useState<Drag | undefined>(undefined);

  // Cancel, not flush: the consumer that would take the report is the thing going away.
  useEffect(() => {
    return () => {
      drag?.report.cancel();
    };
  }, [drag]);

  if (onResize === undefined) {
    return undefined;
  }

  const start = (key: string, event: PointerEvent<HTMLElement>): void => {
    const cell = event.currentTarget.closest('th');

    invariant(cell !== null, 'A resize handle belongs inside a column head.');

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);

    setDrag({
      key,
      x: event.clientX,
      width: cell.getBoundingClientRect().width,
      report: throttle((send: () => void) => {
        send();
      }, REPORT_MS),
    });
  };

  const move = (event: PointerEvent<HTMLElement>): void => {
    if (drag === undefined) {
      return;
    }

    const width = Math.max(MIN_WIDTH_PX, drag.width + (event.clientX - drag.x));

    drag
      .report(() => {
        onResize(drag.key, width);
      });
  };

  const end = (): void => {
    // Flush, not cancel: cancel drops the pending trailing call, settling the column up to a
    // frame behind where the pointer was released.
    drag?.report.flush();
    setDrag(undefined);
  };

  const columnResize = {
    resizing: drag?.key,
    start,
    move,
    end,
  };

  return columnResize;
};
