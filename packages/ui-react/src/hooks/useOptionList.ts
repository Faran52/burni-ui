import { groupBoundaries } from '@burni-ui/design';
import { useCallback, useMemo } from 'react';

import { useWindow, type Windowed } from './useWindow.ts';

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
  // One option with a detail line gives every row one, so the rows keep one height.
  readonly twoLine: boolean;
  readonly window: Windowed;
  readonly windowed: boolean;
  // Only for a windowed list; a whole one is the machine's own content, which Zag scrolls itself.
  readonly scrollToIndex: ((details: ScrollToIndexDetails) => void)
    | undefined;
}

// A row with an icon and a detail line is taller, and measureElement corrects it on first paint.
const ROW_ESTIMATE = 32;
// Clear of the faded edge.
const EDGE = 16;

export const useOptionList = (options: readonly ListOption[], enabled: boolean): OptionList => {
  const rows = useMemo<readonly OptionRow[]>(() => {
    return groupBoundaries(options)
      .flatMap(({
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
          const ungrouped = [row];

          return ungrouped;
        }

        const label: GroupRow = {
          kind: 'group',
          // Keyed by the option it sits above, not by the group: a group that is not contiguous
          // starts a run every time it reappears, and the name alone is one key for all of them.
          key: `group:${item.value}`,
          label: group,
        };

        const labelled = [label, row];

        return labelled;
      });
  }, [options]);

  const twoLine = useMemo(() => {
    return options
      .some((option) => {
        return option.detail !== undefined;
      });
  }, [options]);

  const keys = useMemo(() => {
    return rows
      .map((row) => {
        return row.key;
      });
  }, [rows]);

  // The machine counts options; the list counts rows, because a group label is a row nobody picks.
  const rowOfOption = useMemo(() => {
    const out: number[] = [];

    rows
      .forEach((row, index) => {
        if (row.kind === 'option') {
          out.push(index);
        }
      });

    return out;
  }, [rows]);

  const window = useWindow(keys, keys.length, ROW_ESTIMATE, enabled, EDGE);
  const { scrollToIndex: scrollToRow } = window;

  const scrollToIndex = useCallback((details: ScrollToIndexDetails) => {
    const row = rowOfOption[details.index];

    if (row === undefined) {
      // The custom-value row sits after the virtual box, so the list cannot place it.
      details
        .getElement()
        ?.scrollIntoView({ block: 'nearest' });

      return;
    }

    scrollToRow(row);
  }, [rowOfOption, scrollToRow]);

  const optionList = {
    rows,
    twoLine,
    window,
    windowed: enabled,
    scrollToIndex: enabled ? scrollToIndex : undefined,
  };

  return optionList;
};
