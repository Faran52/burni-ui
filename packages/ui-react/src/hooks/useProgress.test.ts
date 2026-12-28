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
});
