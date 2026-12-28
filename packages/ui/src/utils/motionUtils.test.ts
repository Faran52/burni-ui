import { collapse, motionCss } from '@linteljs/design-tokens';
import { spring } from 'motion';
import {
  describe,
  expect,
  it,
} from 'vitest';

const REST = 0.002;
const SAMPLE_MS = 30;

describe('motion tokens', () => {
  it('runs a collapse on the collapse spring, ending where it comes to rest', () => {
    const generator = spring({
      keyframes: [0, 1],
      visualDuration: collapse.visualDuration,
      bounce: collapse.bounce,
    });
    let rest = 0;

    while (1 - generator.next(rest).value > REST) {
      rest += 1;
    }

    const count = Math.max(Math.round(rest / SAMPLE_MS), 2);
    const stops = Array.from({ length: count }, (_, index) => {
      return index === count - 1
        ? 1
        : Math.round(generator.next((rest * index) / (count - 1)).value * 10_000) / 10_000;
    });

    expect(motionCss['motion-collapse']).toBe(`${String(rest)}ms`);
    expect(motionCss['motion-collapse-ease']).toBe(`linear(${stops.join(', ')})`);
  });
});
