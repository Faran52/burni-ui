import { renderHook } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { useMounted } from './useMounted.ts';

import type { FC } from 'react';

const Answer: FC = () => {
  const mounted = useMounted();

  return String(mounted);
};

describe('useMounted', () => {
  it('is false on a server, and true from the first render in a browser', () => {
    const seen: boolean[] = [];
    const markup = renderToString(<Answer />);

    renderHook(() => {
      seen.push(useMounted());
    });

    expect(markup).toBe('false');
    expect(seen).toEqual([true]);
  });
});
