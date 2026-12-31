import { clamp } from 'es-toolkit';
import {
  type PointerEvent,
  useRef,
  useState,
} from 'react';

export interface ResizeDragOptions {
  readonly size: number;
  readonly minSize: number;
  readonly maxSize: number;
  readonly horizontal: boolean;
  readonly disabled: boolean;
  // 1 where the pane grows as the pointer goes right or down, -1 where it shrinks.
  readonly growth: 1 | -1;
  readonly onResize: (size: number) => void;
  readonly onResizeEnd: ((size: number) => void)
    | undefined;
}

export interface ResizeDrag {
  readonly dragging: boolean;
  readonly onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  readonly onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  readonly onLostPointerCapture: (event: PointerEvent<HTMLElement>) => void;
}

export const useResizeDrag = ({
  size,
  minSize,
  maxSize,
  horizontal,
  disabled,
  growth,
  onResize,
  onResizeEnd,
}: ResizeDragOptions): ResizeDrag => {
  const [dragging, setDragging] = useState(false);
  // Every touch is captured by itself, so a capture does not tell which pointer has the handle.
  const pointerRef = useRef<number | null>(null);
  const originRef = useRef(0);
  // Moves can outrun a render, so the size last reported is not always the prop.
  const reportedRef = useRef(size);

  const along = ({ clientX, clientY }: PointerEvent<HTMLElement>): number => {
    return (horizontal ? clientX : clientY) * growth;
  };

  const drag: ResizeDrag = {
    dragging,
    onPointerDown: (event) => {
      if (event.button !== 0 || disabled || pointerRef.current !== null) {
        return;
      }

      // Or the press selects text. It stops the focus as well, so that is moved by hand.
      event.preventDefault();

      event.currentTarget.focus({
        preventScroll: true,
        focusVisible: false,
      });

      event.currentTarget.setPointerCapture(event.pointerId);
      pointerRef.current = event.pointerId;
      originRef.current = along(event) - clamp(size, minSize, maxSize);
      reportedRef.current = size;
      setDragging(true);
    },
    onPointerMove: (event) => {
      const {
        buttons,
        currentTarget,
        pointerId,
      } = event;

      if (disabled || pointerRef.current !== pointerId) {
        return;
      }

      // A context menu can swallow the release.
      if (buttons === 0) {
        currentTarget.releasePointerCapture(pointerId);

        return;
      }

      const next = clamp(along(event) - originRef.current, minSize, maxSize);

      if (next !== reportedRef.current) {
        reportedRef.current = next;
        onResize(next);
      }
    },
    // Follows a release and a cancelled pointer alike.
    onLostPointerCapture: ({ pointerId }) => {
      if (pointerRef.current !== pointerId) {
        return;
      }

      pointerRef.current = null;
      setDragging(false);
      onResizeEnd?.(reportedRef.current);
    },
  };

  return drag;
};
