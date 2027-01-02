import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { measure } from './measureUtils.ts';

const TALL = 300;
const STALL_MS = 150;

const wait = (ms: number): Promise<void> => {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};

const stall = (): void => {
  const end = performance.now() + STALL_MS;

  while (performance.now() < end) {
    // Holds the page, as a busy machine does.
  }
};

describe('measure', () => {
  let box: HTMLElement;

  beforeEach(() => {
    box = document.createElement('div');
    box.id = 'measured';
    box.style.height = '0px';
    document.body.append(box);
  });

  afterEach(() => {
    box.remove();
  });

  it('does not take the frames a busy machine drops for a jump', async () => {
    const { done } = measure({
      target: '#measured',
      ms: 800,
    });

    box.animate({ height: ['0px', `${String(TALL)}px`] }, {
      duration: 500,
      fill: 'forwards',
    });

    await wait(100);
    stall();

    const report = await done;

    expect(report.to).toBe(TALL);
    expect(report.maxStep).toBeLessThan(TALL / 10);
  });

  it('sees a jump', async () => {
    const { done } = measure({
      target: '#measured',
      ms: 400,
    });

    await wait(100);
    box.style.height = `${String(TALL)}px`;

    const report = await done;

    expect(report.to).toBe(TALL);
    expect(report.maxStep).toBeGreaterThan(TALL / 2);
  });
});
