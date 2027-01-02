import {
  describe,
  expect,
  it,
} from 'vitest';

import { subscribeToNothing } from './storeUtils.ts';

describe('subscribeToNothing', () => {
  it('hands React what stops listening, as every store has to', () => {
    const stop = subscribeToNothing();

    expect(stop).toBeTypeOf('function');
    expect(stop).not.toThrow();
  });
});
