import { composeStories } from '@storybook/react-vite';
import {
  describe,
  expect,
  it,
} from 'vitest';

import * as stories from './Steps.stories.tsx';

const { Playground, Vertical } = composeStories(stories);

const rects = (part: string): DOMRect[] => {
  return [...document.querySelectorAll(`[data-scope="steps"][data-part="${part}"]`)].map((element) => {
    return element.getBoundingClientRect();
  });
};

const centreX = (rect: DOMRect): number => {
  return rect.left + rect.width / 2;
};

describe('Steps layout', () => {
  it('gives every bar the same width and every step one height, whatever its label', async () => {
    await Playground.run();

    const [first, ...others] = rects('separator').map((rect) => {
      return rect.width;
    });
    const heights = new Set(rects('trigger').map((rect) => {
      return rect.height;
    }));

    expect(others.every((width) => {
      return Math.abs(width - (first ?? 0)) < 0.5;
    })).toBe(true);
    expect(heights.size).toBe(1);
  });

  it('draws each vertical bar under its mark, between it and the next', async () => {
    await Vertical.run();

    const marks = rects('indicator');
    const bars = rects('separator');

    expect(bars).toHaveLength(marks.length - 1);
    bars.forEach((bar, index) => {
      const mark = marks[index];
      const next = marks[index + 1];

      expect(mark).toBeDefined();
      expect(next).toBeDefined();
      expect(Math.abs(centreX(bar) - centreX(mark ?? bar))).toBeLessThan(0.5);
      expect(bar.top).toBeGreaterThan(mark?.bottom ?? 0);
      expect(bar.bottom).toBeLessThan(next?.top ?? 0);
    });
  });
});
