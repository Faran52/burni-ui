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

// For what stays in sight until it has gone.
export const LEAVING_CLOCK: KeyframeAnimationOptions = {
  ...TRAVEL_CLOCK,
  fill: 'forwards',
};

const HALF_SEEN = 0.5;

// Held back at first: what leaves from the same place is all but gone before it shows.
export const ARRIVING_OPACITY = [
  0,
  0,
  HALF_SEEN,
  1,
];
