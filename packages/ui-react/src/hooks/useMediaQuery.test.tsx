import { act, renderHook } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { useMediaQuery } from './useMediaQuery.ts';

import type { FC } from 'react';

// The window the document is drawn in, which is the one a media query measures.
const page = document.defaultView ?? window;

const resizeTo = (width: number): void => {
  act(() => {
    Object.assign(page, { innerWidth: width });
    page.dispatchEvent(new Event('resize'));
  });
};

const Answer: FC = () => {
  const matches = useMediaQuery('(min-width: 0px)');

  return String(matches);
};

beforeEach(() => {
  resizeTo(1000);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useMediaQuery', () => {
  it('says whether the window matches, and again each time that changes', () => {
    const { result } = renderHook(() => {
      return useMediaQuery('(max-width: 500px)');
    });
    const wide = result.current;

    resizeTo(400);

    const narrow = result.current;

    resizeTo(600);

    expect(wide).toBe(false);
    expect(narrow).toBe(true);
    expect(result.current).toBe(false);
  });

  it('follows another query once it is handed one', () => {
    const { result, rerender } = renderHook(useMediaQuery, { initialProps: '(max-width: 500px)' });

    rerender('(max-width: 800px)');

    const before = result.current;

    resizeTo(700);

    expect(before).toBe(false);
    expect(result.current).toBe(true);
  });

  it('stops listening when it goes away', () => {
    const list = window.matchMedia('(max-width: 500px)');
    const listen = vi.spyOn(list, 'addEventListener');
    const stop = vi.spyOn(list, 'removeEventListener');

    vi.spyOn(window, 'matchMedia').mockReturnValue(list);

    const { unmount } = renderHook(() => {
      return useMediaQuery('(max-width: 500px)');
    });

    const early = stop.mock.calls.length;

    unmount();

    expect(early).toBe(0);
    expect(listen).toHaveBeenCalledExactlyOnceWith('change', expect.any(Function));
    expect(stop.mock.calls).toEqual(listen.mock.calls);
  });

  it('matches nothing on a server, which has no window to ask', () => {
    const markup = renderToString(<Answer />);

    expect(markup).toBe('false');
  });
});
