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

  it('is leaving from the moment it is closed until it is gone', async () => {
    const { result, rerender } = renderHook(usePresence, { initialProps: true });
    const open = result.current;

    rerender(false);

    const closing = result.current;

    await waitFor(() => {
      expect(result.current.mounted).toBe(false);
    });

    expect(open.exiting).toBe(false);
    expect(closing.mounted).toBe(true);
    expect(closing.exiting).toBe(true);
    expect(result.current.exiting).toBe(false);
  });
});
