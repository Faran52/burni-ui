// @vitest-environment node
import { renderToString } from 'react-dom/server';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { useReducedMotion } from './useReducedMotion.ts';

import type { FC } from 'react';

const Motion: FC = () => {
  return useReducedMotion() ? 'still' : 'moving';
};

describe('useReducedMotion on a server', () => {
  it('takes it that motion is welcome, since there is nobody to ask', () => {
    const markup = renderToString(<Motion />);

    expect(markup).toBe('moving');
  });
});
