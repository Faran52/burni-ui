import {
  cx,
  dataAttr,
  paneDividerStyles as look,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  resizeHandleStyles as styles,
} from '@burni-ui/design';
import { clamp, noop } from 'es-toolkit';

import { useDirection } from '../material/Material.tsx';

import { useResizeDrag } from './hooks/useResizeDrag.ts';

import type { FC, KeyboardEvent } from 'react';

export interface ResizeHandleProps extends PassthroughProps {
  readonly label: string;
  // Pixels, like every size here. The app holds it and draws the pane with it.
  readonly size: number;
  readonly minSize: number;
  readonly maxSize: number;
  readonly onResize: (size: number) => void;
  readonly onResizeEnd?: ((size: number) => void)
    | undefined;
  readonly orientation?: 'horizontal' | 'vertical' | undefined;
  // The side of the handle the sized pane is on. In a vertical layout `start` is above.
  readonly side?: 'start' | 'end' | undefined;
  readonly keyboardResizeBy?: number | undefined;
  readonly disabled?: boolean | undefined;
  readonly className?: string | undefined;
}

export const ResizeHandle: FC<ResizeHandleProps> = ({
  label,
  size,
  minSize,
  maxSize,
  onResize,
  onResizeEnd = noop,
  orientation = 'horizontal',
  side = 'start',
  keyboardResizeBy = 10,
  disabled = false,
  className,
  ...rest
}) => {
  const horizontal = orientation === 'horizontal';
  const mirrored = useDirection() === 'rtl' && horizontal;
  const reversed = (side === 'start') === mirrored;

  const { dragging, ...pointer } = useResizeDrag({
    size,
    minSize,
    maxSize,
    horizontal,
    disabled,
    reversed,
    onResize,
    onResizeEnd,
  });

  const onKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    const step = reversed ? -keyboardResizeBy : keyboardResizeBy;

    const targets = new Map([
      [horizontal ? 'ArrowRight' : 'ArrowDown', size + step],
      [horizontal ? 'ArrowLeft' : 'ArrowUp', size - step],
      ['Home', minSize],
      ['End', maxSize],
    ]);
    const target = targets.get(event.key);

    if (target === undefined || disabled) {
      return;
    }

    event.preventDefault();

    const next = clamp(target, minSize, maxSize);

    if (next !== size) {
      onResize(next);
      onResizeEnd(next);
    }
  };

  const shown = Math.round(clamp(size, minSize, maxSize));
  const held = {
    ...pointer,
    onKeyDown,
  };

  const rootProps = part(
    cx('burni-resize-handle', className),
    reset.focusRing,
    look.handle,
    horizontal ? look.handleHorizontal : look.handleVertical,
    styles.root,
    horizontal ? styles.horizontal : styles.vertical,
    disabled && styles.disabled,
  );
  const gripProps = part(
    'burni-resize-handle__grip',
    look.grip,
    horizontal ? look.gripHorizontal : look.gripVertical,
  );

  return (
    <div
      {...passthrough(rest)}
      {...rootProps}
      {...held}
      role="separator"
      aria-label={label}
      aria-orientation={horizontal ? 'vertical' : 'horizontal'}
      aria-valuenow={shown}
      aria-valuemin={minSize}
      aria-valuemax={maxSize}
      data-dragging={dataAttr(dragging)}
      data-disabled={dataAttr(disabled)}
      tabIndex={disabled ? undefined : 0}
    >
      <span {...gripProps} />
    </div>
  );
};
