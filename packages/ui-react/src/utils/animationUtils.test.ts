import {
  motionCss,
  rise,
  toggle,
} from '@burni-ui/tokens';
import {
  describe,
  expect,
  it,
} from 'vitest';

import { TOGGLE_CLOCK, TRAVEL_CLOCK } from './animationUtils.ts';

describe('the clocks', () => {
  it('run in milliseconds for as long as their tokens say in seconds', () => {
    expect(TOGGLE_CLOCK).toEqual({
      duration: toggle.duration * 1000,
      easing: motionCss['motion-pop-ease'],
    });

    expect(TRAVEL_CLOCK).toEqual({
      duration: rise.visualDuration * 1000,
      easing: motionCss['motion-toggle-ease'],
    });
  });
});
