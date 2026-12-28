import { renderHook } from '@testing-library/react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { useReposition } from './useReposition.ts';

import type { Placement } from '@zag-js/popover';

describe('useReposition', () => {
  it.each([
    [
      'hands a new placement over while it is open',
      true,
      [[{ placement: 'top' }]],
    ],
    [
      'leaves a closed one for the machine to place when it opens',
      false,
      [],
    ],
  ])('%s', (_, open, expected) => {
    const reposition = vi.fn();
    const initialProps: Placement = 'bottom';
    const { rerender } = renderHook<undefined, Placement>((placement) => {
      useReposition({
        open,
        reposition,
      }, placement);

      return undefined;
    }, { initialProps });

    reposition.mockClear();
    rerender('bottom');

    expect(reposition).not.toHaveBeenCalled();

    rerender('top');

    expect(reposition.mock.calls).toEqual(expected);
  });
});
