import { collapse, motionCss } from '@linteljs/tokens';
import { spring } from 'motion';
import {
  describe,
  expect,
  it,
} from 'vitest';

describe('motion tokens', () => {
  it('runs a collapse keyframe on the collapse spring itself', () => {
    const css = String(spring({
      keyframes: [0, 1],
      visualDuration: collapse.visualDuration,
      bounce: collapse.bounce,
    }));

    expect(`${motionCss['motion-collapse']} ${motionCss['motion-collapse-ease']}`).toBe(css);
  });
});
