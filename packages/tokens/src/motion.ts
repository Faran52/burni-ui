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

interface Bezier {
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
}

// Anything the motion vocabulary hands to `animate`.
export type MotionSpec = Eased | Spring | Tween;

export type SpringName = keyof typeof springs;

const MS_PER_SECOND = 1000;

const bezier = ({
  x1,
  y1,
  x2,
  y2,
}: Bezier): Eased['ease'] => {
  const points: Eased['ease'] = [
    x1,
    y1,
    x2,
    y2,
  ];

  return points;
};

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
  ease: bezier({
    x1: 0.42,
    y1: 0.04,
    x2: 0.24,
    y2: 1,
  }),
};

/* The JS half of `--motion-state`, so a state change driven from script and one driven from the
   stylesheet are the same motion. A toggle is not a gesture settling: nothing was grabbed, so
   nothing should overshoot. */
export const state: Eased = {
  duration: 0.16,
  ease: bezier({
    x1: 0.2,
    y1: 0,
    x2: 0,
    y2: 1,
  }),
};

/* A switch is toggled often and read at a glance, so its travel is slower than a state flick and
   softer at both ends. It never overshoots: nothing was grabbed. */
export const toggle: Eased = {
  duration: 0.28,
  ease: bezier({
    x1: 0.4,
    y1: 0,
    x2: 0.2,
    y2: 1,
  }),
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

const COLLAPSE_STOPS = '0, 0.1103, 0.3114, 0.5046, 0.6592, 0.7726, 0.8516, 0.9047, '
  + '0.9396, 0.9621, 0.9765, 0.9855, 0.9911, 0.9946, 0.9967, 1';

/* The CSS half. No stylesheet writes its own milliseconds. */
export const motionCss = {
  'motion-fast': `${String(state.duration * MS_PER_SECOND)}ms`,
  'motion-ease': `cubic-bezier(${state.ease.join(',')})`,
  /* The pair, for the transition lists that name three properties and would not otherwise fit. */
  'motion-state': 'var(--motion-fast) var(--motion-ease)',
  'motion-toggle': `${String(toggle.duration * MS_PER_SECOND)}ms`,
  'motion-toggle-ease': `cubic-bezier(${toggle.ease.join(',')})`,
  /* Hover is not a state flick. `--motion-fast` is the clock for something that changes and is
     done with it, a box ticking or a ring appearing. A raised surface washing to a lighter ramp
     is a fade across a deliberately small delta, and at 160ms it has landed before the eye has
     followed it: the change is seen, the movement is not. */
  'motion-hover': '260ms',
  /* A popup opening and closing is the one place the plan puts a spring in CSS rather than JS:
     nothing can interrupt it mid-flight, so there is no velocity to carry. Same two specs as
     `popover` and `dismiss` above, split because StyleX drops the `animation` shorthand. */
  'motion-pop': `${String(popover.visualDuration * MS_PER_SECOND)}ms`,
  'motion-pop-ease': 'cubic-bezier(.2,.9,.3,1)',
  'motion-dismiss': `${String(dismiss.duration * MS_PER_SECOND)}ms`,
  'motion-dismiss-ease': 'cubic-bezier(.4,0,1,1)',
  /* A dialog is a slab, not a popover, and the motion table pairs it with `rise` and `leave`
     rather than with `popover` and `dismiss`. Bigger surfaces move slower, and the overshoot is
     `rise`'s bounce made visible: the one place a CSS curve is allowed past 1, because a scale
     settling past its target is the whole point of a spring and nothing can interrupt it. */
  'motion-rise': `${String(rise.visualDuration * MS_PER_SECOND)}ms`,
  'motion-rise-ease': 'cubic-bezier(.22,1.12,.3,1)',
  'motion-leave': `${String(leave.duration * MS_PER_SECOND)}ms`,
  'motion-leave-ease': 'cubic-bezier(.4,0,1,1)',
  // `collapse` as CSS, cut where it is within 0.2% of rest; a test in @linteljs/design derives the same.
  'motion-collapse': '485ms',
  'motion-collapse-ease': `linear(${COLLAPSE_STOPS})`,
} as const;
