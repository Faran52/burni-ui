import { renderHook } from '@testing-library/react';
import {
  afterEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { useReducedMotion } from './useReducedMotion.ts';

const askedFor = vi.fn<(media: string) => boolean>();

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useReducedMotion', () => {
  it('is what the system says about motion', () => {
    const yes = window.matchMedia('(min-width: 0px)');
    const no = window.matchMedia('(max-width: 0px)');

    vi.spyOn(window, 'matchMedia')
      .mockImplementation((media) => {
        return askedFor(media) ? yes : no;
      });

    askedFor
      .mockImplementation((media) => {
        return media === '(prefers-reduced-motion: reduce)';
      });

    const { result: still } = renderHook(useReducedMotion);

    askedFor.mockReturnValue(false);

    const { result: moving } = renderHook(useReducedMotion);

    expect(still.current).toBe(true);
    expect(moving.current).toBe(false);
  });
});
