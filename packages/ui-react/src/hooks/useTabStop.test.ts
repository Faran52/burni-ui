import { renderHook } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { useTabStop } from './useTabStop.ts';

describe('useTabStop', () => {
  it('asks for no stop before there is an element to look in', () => {
    const { result } = renderHook(() => {
      return useTabStop({ current: null });
    });

    expect(result.current).toBeUndefined();
  });

  it('counts a link, and not one taken out of the tab order', () => {
    const wrapper = document.createElement('span');

    wrapper.innerHTML = '<a href="/runs">Runs</a>';

    const linked = renderHook(() => {
      return useTabStop({ current: wrapper });
    });

    expect(linked.result.current).toBeUndefined();

    wrapper.innerHTML = '<a href="/runs" tabindex="-1">Runs</a>';

    const unlinked = renderHook(() => {
      return useTabStop({ current: wrapper });
    });

    expect(unlinked.result.current).toBe(0);
  });
});
