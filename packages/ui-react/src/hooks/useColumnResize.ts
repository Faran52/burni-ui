import { throttle } from 'es-toolkit';
import {
  type PointerEvent,
  useEffect,
  useState,
} from 'react';

interface Drag {
  readonly key: string;
  readonly x: number;
  readonly width: number;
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
): ColumnResize => {
  const [drag, setDrag] = useState<Drag | undefined>(undefined);
  const [report] = useState(() => {
    return throttle((fn: () => void) => {
      fn();
    }, REPORT_MS);
  });

  // Cancel, not flush: the consumer that would take the report is the thing going away.
  useEffect(() => {
    return () => {
      report.cancel();
    };
  }, [report]);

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
    // Flush, not cancel: cancel drops the pending trailing call, settling the column up to a
    // frame behind where the pointer was released.
    report.flush();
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
