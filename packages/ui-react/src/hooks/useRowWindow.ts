import { useVirtualizer } from '@tanstack/react-virtual';
import { useState } from 'react';

import type { VirtualItem } from '@tanstack/react-virtual';

export interface RowWindow {
  readonly items: readonly VirtualItem[];
  // Spacer heights, because a table row cannot be positioned out of the table's own layout.
  readonly before: number;
  readonly after: number;
  // The indexes the window is asking for, which is how a paged table knows what to fetch.
  readonly start: number;
  readonly reach: number;
  readonly measure: (node: Element | null) => void;
  readonly setScrollNode: (node: HTMLElement | null) => void;
  readonly active: boolean;
}

// A row with one line of text. measureElement corrects a nested row that has sprung open.
const ROW_ESTIMATE = 37;

const OVERSCAN = 6;

export const useRowWindow = (keys: readonly string[], enabled: boolean): RowWindow => {
  const [node, setNode] = useState<HTMLElement | null>(null);

  const virtualizer = useVirtualizer({
    count: keys.length,
    getScrollElement: () => {
      return node;
    },
    estimateSize: () => {
      return ROW_ESTIMATE;
    },
    getItemKey: (index) => {
      return keys[index] ?? index;
    },
    overscan: OVERSCAN,
    enabled,
  });

  const items = virtualizer.getVirtualItems();
  const last = items.at(-1);

  return {
    items,
    before: items[0]?.start ?? 0,
    after: last === undefined ? 0 : virtualizer.getTotalSize() - last.end,
    start: items[0]?.index ?? -1,
    reach: last?.index ?? -1,
    measure: virtualizer.measureElement,
    setScrollNode: setNode,
    active: enabled && node !== null && items.length > 0,
  };
};
