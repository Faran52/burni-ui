import {
  describe,
  expect,
  it,
} from 'vitest';

import { lensMap, lensPill } from './lensUtils.ts';

const SIZE = {
  width: 42,
  height: 26,
};

describe('lensPill', () => {
  it('is a capsule of the size it is given', () => {
    const pill = decodeURIComponent(lensPill(SIZE));

    expect(pill).toContain("<rect width='42' height='26' rx='13'/>");
  });
});

describe('lensMap', () => {
  it('is nothing where there is no canvas to draw it on', () => {
    const map = lensMap(SIZE);

    expect(map).toBeUndefined();
  });
});
