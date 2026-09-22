import { useVirtualizer } from '@tanstack/react-virtual';
import {
  useCallback,
  useMemo,
  useState,
} from 'react';

import { groupBoundaries } from '@utils/listUtils.tsx';

import type { ListOption } from '@internal';
import type { Virtualizer } from '@tanstack/react-virtual';
import type { ScrollToIndexDetails } from '@zag-js/select';

interface GroupRow {
  readonly kind: 'group';
  readonly key: string;
  readonly label: string;
}

interface ItemRow {
  readonly kind: 'option';
  readonly key: string;
  readonly item: ListOption;
}

export type OptionRow = GroupRow | ItemRow;

export interface OptionList {
  readonly rows: readonly OptionRow[];
  // False for a list short enough to draw whole, which is nearly all of them.
  readonly active: boolean;
  readonly virtualizer: Virtualizer<HTMLElement, Element>;
  readonly setScrollNode: (node: HTMLElement | null) => void;
  readonly scrollToIndex: (details: ScrollToIndexDetails) => void;
}

// A row with an icon and a detail line is taller, and measureElement corrects it on first paint.
const ROW_ESTIMATE = 32;

const OVERSCAN = 8;

export const useOptionList = (options: readonly ListOption[], enabled: boolean): OptionList => {
  // State, not a ref: the virtualizer has to re-read the scroller on the render it attaches.
  const [node, setNode] = useState<HTMLElement | null>(null);

  const rows = useMemo<readonly OptionRow[]>(() => {
    return groupBoundaries(options).flatMap(({
      item,
      group,
      startsGroup,
    }) => {
      const row: ItemRow = {
        kind: 'option',
        key: item.value,
        item,
      };

      if (!startsGroup || group === undefined) {
        return [row];
      }

      const label: GroupRow = {
        kind: 'group',
        // Keyed by the option it sits above, not by the group: a group that is not contiguous
        // starts a run every time it reappears, and the name alone is one key for all of them.
        key: `group:${item.value}`,
        label: group,
      };

      return [label, row];
    });
  }, [options]);

  // The machine counts options; the list counts rows, because a group label is a row nobody picks.
  const rowOfOption = useMemo(() => {
    const out: number[] = [];

    rows.forEach((row, index) => {
      if (row.kind === 'option') {
        out.push(index);
      }
    });

    return out;
  }, [rows]);

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => {
      return node;
    },
    estimateSize: () => {
      return ROW_ESTIMATE;
    },
    getItemKey: (index) => {
      return rows[index]?.key ?? index;
    },
    overscan: OVERSCAN,
    enabled,
  });

  const scrollToIndex = useCallback((details: ScrollToIndexDetails) => {
    const row = rowOfOption[details.index];

    if (row === undefined) {
      // The custom-value row sits after the virtual box, so the list cannot place it.
      details.getElement()?.scrollIntoView({ block: 'nearest' });

      return;
    }

    virtualizer.scrollToIndex(row, {
      align: 'center',
      behavior: 'auto',
    });
  }, [rowOfOption, virtualizer]);

  return {
    rows,
    active: enabled,
    virtualizer,
    setScrollNode: setNode,
    scrollToIndex,
  };
};
