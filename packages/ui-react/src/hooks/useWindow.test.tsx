import {
  act,
  renderHook,
  type RenderHookResult,
} from '@testing-library/react';
import { range } from 'es-toolkit';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { useWindow, type Windowed } from './useWindow.ts';

const KEYS = range(100)
  .map((index) => {
    return `row-${String(index)}`;
  });

const draw = (
  keys: readonly string[] = KEYS,
  enabled = true,
  count = keys.length,
): RenderHookResult<Windowed, unknown> => {
  return renderHook(() => {
    return useWindow(keys, count, 40, enabled);
  });
};

// A box 400 high, which is ten rows.
const scroller = (): HTMLElement => {
  const box = document.createElement('div');

  vi.spyOn(box, 'offsetHeight', 'get').mockReturnValue(400);
  vi.spyOn(box, 'clientHeight', 'get').mockReturnValue(400);
  vi.spyOn(box, 'scrollHeight', 'get').mockReturnValue(4000);

  return box;
};

describe('useWindow', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('draws as much as a box of 400 holds before there is one to measure', () => {
    const { result } = draw();
    const {
      items,
      active,
      total,
      start,
      reach,
      before,
      after,
    } = result.current;

    const window = {
      active,
      total,
      start,
      reach,
      before,
      after,
    };

    expect(window).toEqual({
      active: true,
      total: 4000,
      start: 0,
      reach: 17,
      before: 0,
      after: 4000 - 18 * 40,
    });

    expect(items[3]?.key).toBe('row-3');
  });

  it.each([
    [
      'there are no rows',
      [],
      true,
    ],
    [
      'it is not asked for',
      KEYS,
      false,
    ],
  ] as const)('asks for nothing while %s', (_, keys, enabled) => {
    const { result } = draw(keys, enabled);

    expect(result.current).toMatchObject({
      items: [],
      active: false,
      start: -1,
      reach: -1,
      before: 0,
      after: 0,
    });
  });

  it('holds a place for each row still on its way', () => {
    const { result } = draw(['5'], true, 6);
    const drawn = result.current.items
      .map((item) => {
        return item.key;
      });

    expect(result.current.total).toBe(6 * 40);

    expect(drawn).toEqual([
      '5',
      'pending:1',
      'pending:2',
      'pending:3',
      'pending:4',
      'pending:5',
    ]);
  });

  it('follows its box as it scrolls', () => {
    const { result } = draw();
    const box = scroller();

    act(() => {
      result.current.setScrollNode(box);
    });

    act(() => {
      box.scrollTop = 2000;
      box.dispatchEvent(new Event('scroll'));
    });

    expect(result.current).toMatchObject({
      start: 42,
      before: 42 * 40,
    });
  });

  it('brings a row to the middle of its box', () => {
    const { result } = draw();
    const box = scroller();
    const scrollTo = vi.spyOn(box, 'scrollTo');

    act(() => {
      result.current.setScrollNode(box);
    });

    scrollTo.mockClear();

    act(() => {
      result.current.scrollToIndex(50);
    });

    expect(scrollTo).toHaveBeenCalledWith({
      top: 50 * 40 + 20 - 200,
      behavior: 'auto',
    });
  });
});
