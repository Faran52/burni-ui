import { renderHook } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { useProgress } from './useProgress.ts';

describe('useProgress', () => {
  it.each([
    [
      'as a share of the whole when nobody says how',
      undefined,
      '50%',
    ],
    [
      'in the format it is given',
      {
        style: 'unit',
        unit: 'megabyte',
      } as const,
      '50 MB',
    ],
  ])('prints its value %s', (_, formatOptions, expected) => {
    const { result } = renderHook(() => {
      return useProgress({
        value: 50,
        locale: 'en-US',
        formatOptions,
      });
    });

    expect(result.current.valueAsString).toBe(expected);
  });

  it('is at nothing, and not at no number, while there is nothing to do', () => {
    const { result } = renderHook(() => {
      return useProgress({
        value: 0,
        max: 0,
        locale: 'en-US',
      });
    });

    expect(result.current.valueAsString).toBe('0%');
    expect(result.current.percent).toBe(0);
  });

  it('lies down when nobody says which way it goes', () => {
    const { result } = renderHook(() => {
      return useProgress({ value: 50 });
    });
    const root = result.current.getRootProps();

    expect(root).toHaveProperty('data-orientation', 'horizontal');
  });
});
