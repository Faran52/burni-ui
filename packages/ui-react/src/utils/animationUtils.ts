import {
  motionCss,
  rise as RISE,
  toggle as TOGGLE,
} from '@burni-ui/tokens';

const MS_PER_SECOND = 1000;

// For what comes in, goes or changes in its place.
export const TOGGLE_CLOCK: KeyframeAnimationOptions = {
  duration: TOGGLE.duration * MS_PER_SECOND,
  easing: motionCss['motion-pop-ease'],
};

// For a panel on its way to another place and size.
export const TRAVEL_CLOCK: KeyframeAnimationOptions = {
  duration: RISE.visualDuration * MS_PER_SECOND,
  easing: motionCss['motion-toggle-ease'],
};
