// The motion vocabulary, stated once.

export interface Spring {
  readonly type: 'spring';
  readonly visualDuration: number;
  readonly bounce: number;
}

export interface Tween {
  readonly duration: number;
}

// A tween that names its curve, which a bare `Tween` cannot.
export interface Eased {
  readonly duration: number;
  readonly ease: readonly [number, number, number, number];
}

// Anything the motion vocabulary hands to `animate`.
export type MotionSpec = Eased | Spring | Tween;

export type SpringName = keyof typeof springs;

// Asymmetric on purpose: the hand causes the grab so it is immediate, and the system settles the
// release so it lingers.
export const grab: Spring = {
  type: 'spring',
  visualDuration: 0.18,
  bounce: 0.22,
};
export const release: Spring = {
  type: 'spring',
  visualDuration: 0.34,
  bounce: 0.12,
};

// bounce 0.
export const collapse: Spring = {
  type: 'spring',
  visualDuration: 0.3,
  bounce: 0,
};

/* Near its trigger and caused by a click, so it is the fastest surface in the kit. */
export const popover: Spring = {
  type: 'spring',
  visualDuration: 0.38,
  bounce: 0.06,
};

// Opening is a spring and closing is a tween, throughout.
export const dismiss: Tween = { duration: 0.12 };

/* No bounce: an element overshooting its slot crosses whatever it is trading places with, and the
   two read as having swapped twice. */
export const reorder: Spring = {
  type: 'spring',
  visualDuration: 0.38,
  bounce: 0,
};

/* The most-watched motion in the kit, so it gets the longest of the springs. */
export const rise: Spring = {
  type: 'spring',
  visualDuration: 0.42,
  bounce: 0.12,
};
// Closing is a tween, because a surface that springs shut overshoots into nothing and reads as a
// flinch.
export const leave: Tween = { duration: 0.3 };

/* A chart may never overshoot, so a fill is a tween. Dialled in by feel at 1000ms: the complaint
   at 950 was not the duration but the tail of a hard ease-out, which is why the curve is
   ease-in-out rather than faster. */
export const fill: Eased = {
  duration: 1,
  ease: [0.42, 0.04, 0.24, 1],
};

/* The JS half of `--motion-state`, so a state change driven from script and one driven from the
   stylesheet are the same motion. A toggle is not a gesture settling: nothing was grabbed, so
   nothing should overshoot. */
export const state: Eased = {
  duration: 0.16,
  ease: [0.2, 0, 0, 1],
};

/* A switch is toggled often and read at a glance, so its travel is slower than a state flick and
   softer at both ends. It never overshoots: nothing was grabbed. */
export const toggle: Eased = {
  duration: 0.28,
  ease: [0.4, 0, 0.2, 1],
};

/* Long lists stop feeling like a queue. Capped by the caller at about a dozen. */
export const stagger = 0.028;

export const springs = {
  grab,
  release,
  state,
  collapse,
  popover,
  dismiss,
  reorder,
  rise,
  leave,
  fill,
} as const;

const COLLAPSE_STOPS = [
  0, 0.1061, 0.3018, 0.4922, 0.6466, 0.7613, 0.8422, 0.8975, 0.9342, 0.9582,
  0.9737, 0.9836, 0.9898, 0.9937, 0.9961, 0.9976, 0.9985, 0.9991, 1, 1,
] as const;

/* The CSS half. No stylesheet writes its own milliseconds. */
export const motionCss = {
  'motion-fast': `${String(state.duration * 1000)}ms`,
  'motion-ease': `cubic-bezier(${state.ease.join(',')})`,
  /* The pair, for the transition lists that name three properties and would not otherwise fit. */
  'motion-state': 'var(--motion-fast) var(--motion-ease)',
  'motion-toggle': `${String(toggle.duration * 1000)}ms`,
  'motion-toggle-ease': `cubic-bezier(${toggle.ease.join(',')})`,
  /* Hover is not a state flick. `--motion-fast` is the clock for something that changes and is
     done with it, a box ticking or a ring appearing. A raised surface washing to a lighter ramp
     is a fade across a deliberately small delta, and at 160ms it has landed before the eye has
     followed it: the change is seen, the movement is not. */
  'motion-hover': '260ms',
  /* A popup opening and closing is the one place the plan puts a spring in CSS rather than JS:
     nothing can interrupt it mid-flight, so there is no velocity to carry. Same two specs as
     `popover` and `dismiss` above, split because StyleX drops the `animation` shorthand. */
  'motion-pop': `${String(popover.visualDuration * 1000)}ms`,
  'motion-pop-ease': 'cubic-bezier(.2,.9,.3,1)',
  'motion-dismiss': `${String(dismiss.duration * 1000)}ms`,
  'motion-dismiss-ease': 'cubic-bezier(.4,0,1,1)',
  /* A dialog is a slab, not a popover, and the motion table pairs it with `rise` and `leave`
     rather than with `popover` and `dismiss`. Bigger surfaces move slower, and the overshoot is
     `rise`'s bounce made visible: the one place a CSS curve is allowed past 1, because a scale
     settling past its target is the whole point of a spring and nothing can interrupt it. */
  'motion-rise': `${String(rise.visualDuration * 1000)}ms`,
  'motion-rise-ease': 'cubic-bezier(.22,1.12,.3,1)',
  'motion-leave': `${String(leave.duration * 1000)}ms`,
  'motion-leave-ease': 'cubic-bezier(.4,0,1,1)',
  // Motion's own CSS for `collapse`, which a test in @linteljs/ui holds to the spec above.
  'motion-collapse': '600ms',
  'motion-collapse-ease': `linear(${COLLAPSE_STOPS.join(', ')})`,
} as const;
