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
  // The pane shrinks as the pointer goes right or down.
  readonly reversed: boolean;
  readonly onResize: (size: number) => void;
  readonly onResizeEnd: (size: number) => void;
}

export interface ResizeDrag {
  readonly dragging: boolean;
  readonly onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  readonly onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  readonly onLostPointerCapture: (event: PointerEvent<HTMLElement>) => void;
}

interface Hold {
  // Every touch is captured by itself, so a capture does not tell which pointer has the handle.
  readonly pointerId: number;
  readonly origin: number;
  // Moves can outrun a render, so the size last reported is not always the prop.
  reported: number;
}

export const useResizeDrag = ({
  size,
  minSize,
  maxSize,
  horizontal,
  disabled,
  reversed,
  onResize,
  onResizeEnd,
}: ResizeDragOptions): ResizeDrag => {
  const [dragging, setDragging] = useState(false);
  const holdRef = useRef<Hold>(null);

  const along = ({ clientX, clientY }: PointerEvent<HTMLElement>): number => {
    const at = horizontal ? clientX : clientY;

    return reversed ? -at : at;
  };

  const drag: ResizeDrag = {
    dragging,
    onPointerDown: (event) => {
      if (event.button !== 0 || disabled || holdRef.current !== null) {
        return;
      }

      // Or the press selects text. It stops the focus as well, so that is moved by hand.
      event.preventDefault();

      event.currentTarget.focus({
        preventScroll: true,
        focusVisible: false,
      });

      event.currentTarget.setPointerCapture(event.pointerId);

      holdRef.current = {
        pointerId: event.pointerId,
        origin: along(event) - clamp(size, minSize, maxSize),
        reported: size,
      };

      setDragging(true);
    },
    onPointerMove: (event) => {
      const {
        buttons,
        currentTarget,
        pointerId,
      } = event;

      const hold = holdRef.current;

      if (disabled || hold?.pointerId !== pointerId) {
        return;
      }

      // A context menu can swallow the release.
      if (buttons === 0) {
        currentTarget.releasePointerCapture(pointerId);

        return;
      }

      const next = clamp(along(event) - hold.origin, minSize, maxSize);

      if (next !== hold.reported) {
        hold.reported = next;
        onResize(next);
      }
    },
    // Follows a release and a cancelled pointer alike.
    onLostPointerCapture: ({ pointerId }) => {
      const hold = holdRef.current;

      if (hold?.pointerId !== pointerId) {
        return;
      }

      holdRef.current = null;
      setDragging(false);
      onResizeEnd(hold.reported);
    },
  };

  return drag;
};
