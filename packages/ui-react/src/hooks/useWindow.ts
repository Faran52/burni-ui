import { useVirtualizer, type VirtualItem } from '@tanstack/react-virtual';
import { invariant } from 'es-toolkit';
import { useState } from 'react';

export interface Windowed {
  readonly items: readonly VirtualItem[];
  // False until the scroller exists and the window has settled on something to draw. A caller
  // reading it as `enabled` draws a window over a box that has not been measured.
  readonly active: boolean;
  readonly total: number;
  // The indexes the window is asking for, which is how a paged caller knows what to fetch.
  readonly start: number;
  readonly reach: number;
  // Spacer measures, for a layout that cannot position its own children.
  readonly before: number;
  readonly after: number;
  readonly measure: (node: Element | null) => void;
  readonly setScrollNode: (node: HTMLElement | null) => void;
  readonly scrollToIndex: (index: number) => void;
}

const OVERSCAN = 8;

// Until the scroller is measured. Without a height the window is empty, and every row is drawn.
const UNMEASURED = {
  width: 0,
  height: 400,
};

export const useWindow = (
  keys: readonly string[],
  estimate: number,
  enabled: boolean,
  // How far a row that is scrolled to stays from the edge.
  inset = 0,
): Windowed => {
  // State, not a ref: the virtualizer has to re-read the scroller on the render it attaches.
  const [node, setNode] = useState<HTMLElement | null>(null);

  const virtualizer = useVirtualizer({
    count: keys.length,
    getScrollElement: () => {
      return node;
    },
    estimateSize: () => {
      return estimate;
    },
    getItemKey: (index) => {
      const key = keys[index];

      invariant(key !== undefined, 'The window asked for a row past the last one.');

      return key;
    },
    overscan: OVERSCAN,
    scrollPaddingStart: inset,
    scrollPaddingEnd: inset,
    initialRect: UNMEASURED,
    enabled,
  });

  const items = virtualizer.getVirtualItems();
  const last = items.at(-1);
  const total = virtualizer.getTotalSize();

  const windowed: Windowed = {
    items,
    active: items.length > 0,
    total,
    start: items[0]?.index ?? -1,
    reach: last?.index ?? -1,
    before: items[0]?.start ?? 0,
    after: last === undefined ? 0 : total - last.end,
    measure: virtualizer.measureElement,
    setScrollNode: setNode,
    scrollToIndex: (index) => {
      virtualizer.scrollToIndex(index, {
        align: 'center',
        behavior: 'auto',
      });
    },
  };

  return windowed;
};
