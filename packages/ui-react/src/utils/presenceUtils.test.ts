import { renderHook, waitFor } from '@testing-library/react';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { usePresence } from './presenceUtils.ts';

describe('usePresence', () => {
  it('is not leaving while it is open, having been closed before', async () => {
    const { result, rerender } = renderHook(usePresence, { initialProps: false });

    expect(result.current.mounted).toBe(false);

    rerender(true);

    await waitFor(() => {
      expect(result.current.mounted).toBe(true);
    });

    expect(result.current.exiting).toBe(false);
  });
});
