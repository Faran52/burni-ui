import { useCallback, useMemo } from 'react';

import { groupBoundaries } from '@utils/listUtils.tsx';

import { useWindow } from '@hooks/useWindow.ts';

import type { Windowed } from '@hooks/useWindow.ts';
import type { ListOption } from '@internal';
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
  readonly window: Windowed;
  readonly scrollToIndex: (details: ScrollToIndexDetails) => void;
}

// A row with an icon and a detail line is taller, and measureElement corrects it on first paint.
const ROW_ESTIMATE = 32;

export const useOptionList = (options: readonly ListOption[], enabled: boolean): OptionList => {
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

  const keys = useMemo(() => {
    return rows.map((row) => {
      return row.key;
    });
  }, [rows]);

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

  const window = useWindow(keys, ROW_ESTIMATE, enabled);
  const { scrollToIndex: scrollToRow } = window;

  const scrollToIndex = useCallback((details: ScrollToIndexDetails) => {
    const row = rowOfOption[details.index];

    if (row === undefined) {
      // The custom-value row sits after the virtual box, so the list cannot place it.
      details.getElement()?.scrollIntoView({ block: 'nearest' });

      return;
    }

    scrollToRow(row);
  }, [rowOfOption, scrollToRow]);

  return {
    rows,
    window,
    scrollToIndex,
  };
};
