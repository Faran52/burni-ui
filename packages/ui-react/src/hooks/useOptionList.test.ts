import { renderHook } from '@testing-library/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { useOptionList } from './useOptionList.ts';
import * as windowing from './useWindow.ts';

const grouped = [
  {
    value: 'a',
    label: 'A',
    group: 'First',
  },
  {
    value: 'b',
    label: 'B',
    group: 'First',
  },
  {
    value: 'c',
    label: 'C',
    group: 'Second',
  },
];

const loose = [
  {
    value: 'a',
    label: 'A',
  },
  {
    value: 'b',
    label: 'B',
  },
];

const keysOf = (options: Parameters<typeof useOptionList>[0]): string[] => {
  const { result } = renderHook(() => {
    return useOptionList(options, false);
  });

  return result.current.rows
    .map((row) => {
      return row.key;
    });
};

const scrollerOver = (options: Parameters<typeof useOptionList>[0]) => {
  const scrollToRow = vi.fn();
  const { result: whole } = renderHook(() => {
    return windowing.useWindow([], 0, 32, false);
  });

  vi.spyOn(windowing, 'useWindow').mockReturnValue({
    ...whole.current,
    scrollToIndex: scrollToRow,
  });

  const { result } = renderHook(() => {
    return useOptionList(options, true);
  });

  const scroller = {
    scrollToRow,
    scrollToIndex: result.current.scrollToIndex,
  };

  return scroller;
};

describe('useOptionList', () => {
  it('puts a label row above the first option of each group, and none above a loose option', () => {
    const groupedKeys = keysOf(grouped);
    const looseKeys = keysOf(loose);

    expect(groupedKeys).toEqual([
      'group:a',
      'a',
      'b',
      'group:c',
      'c',
    ]);

    expect(looseKeys).toEqual(['a', 'b']);
  });

  it.each([
    [
      'one option has a detail',
      [...loose, {
        value: 'c',
        label: 'C',
        detail: 'More',
      }],
      true,
    ],
    [
      'none has',
      loose,
      false,
    ],
  ])('gives every row two lines or one when %s', (_, options, expected) => {
    const { result } = renderHook(() => {
      return useOptionList(options, false);
    });

    expect(result.current.twoLine).toBe(expected);
  });

  it('scrolls to the row an option is on, counting the labels above it', () => {
    const { scrollToRow, scrollToIndex } = scrollerOver(grouped);

    scrollToIndex?.({
      index: 2,
      getElement: () => {
        return null;
      },
    });

    expect(scrollToRow).toHaveBeenCalledExactlyOnceWith(4);
  });

  it('brings a row past the last option into view itself', () => {
    const { scrollToRow, scrollToIndex } = scrollerOver(grouped);
    const custom = document.createElement('div');
    const intoView = vi.spyOn(custom, 'scrollIntoView');

    scrollToIndex?.({
      index: 3,
      getElement: () => {
        return custom;
      },
    });

    expect(intoView).toHaveBeenCalledExactlyOnceWith({ block: 'nearest' });
    expect(scrollToRow).not.toHaveBeenCalled();
  });

  it('leaves the page alone when the row past the last option is not drawn', () => {
    const { scrollToRow, scrollToIndex } = scrollerOver(grouped);

    scrollToIndex?.({
      index: 3,
      getElement: () => {
        return null;
      },
    });

    expect(scrollToRow).not.toHaveBeenCalled();
  });

  it('draws and scrolls by the options it was last given', () => {
    const scrollToRow = vi.fn();
    const { result: whole } = renderHook(() => {
      return windowing.useWindow([], 0, 32, false);
    });
    const useWindow = vi.spyOn(windowing, 'useWindow').mockReturnValue({
      ...whole.current,
      scrollToIndex: scrollToRow,
    });
    const detailed = grouped
      .map((option) => {
        const more = {
          ...option,
          detail: 'More',
        };

        return more;
      });
    const { result, rerender } = renderHook((options: Parameters<typeof useOptionList>[0]) => {
      return useOptionList(options, true);
    }, { initialProps: loose });

    rerender(detailed);

    result.current.scrollToIndex?.({
      index: 2,
      getElement: () => {
        return null;
      },
    });

    const kinds = result.current.rows
      .map((row) => {
        return row.kind;
      });

    expect(kinds).toEqual([
      'group',
      'option',
      'option',
      'group',
      'option',
    ]);

    expect(result.current.twoLine).toBe(true);

    expect(useWindow).toHaveBeenLastCalledWith([
      'group:a',
      'a',
      'b',
      'group:c',
      'c',
    ], 5, 32, true, 16);

    expect(scrollToRow).toHaveBeenCalledExactlyOnceWith(4);
  });
});
