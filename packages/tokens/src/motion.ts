/*
 * The motion vocabulary, stated once.
 *
 * This file exists because `ai-manager` states these numbers twice, in `ui/constants.ts` and again
 * in `styles/tokens.css`, which DESIGNv2 flags as "one fact written twice". The springs are
 * consumed by JavaScript and the two durations by CSS, and both come from here.
 *
 * `visualDuration` is the perceptual duration, the same parameter SwiftUI's named springs use, not
 * the settling time. That distinction is what lets a spring be specified by feel.
 */

export interface Spring {
  readonly type: 'spring';
  readonly visualDuration: number;
  readonly bounce: number;
}

export interface Tween {
  readonly duration: number;
}

export type SpringName = keyof typeof springs;

/*
 * Asymmetric on purpose: the hand causes the grab so it is immediate, and the system settles the
 * release so it lingers. One gesture, two halves.
 */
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

/*
 * bounce 0. A panel that overshoots its own height shows a strip of what is behind it and then
 * takes it back, which is the component admitting it did not know its own size. Everything else
 * a hand touches bounces; this does not, because nothing here is being thrown.
 */
export const collapse: Spring = {
  type: 'spring',
  visualDuration: 0.3,
  bounce: 0,
};

/* Near its trigger and caused by a click, so it is the fastest surface in the kit. */
export const popover: Spring = {
  type: 'spring',
  visualDuration: 0.24,
  bounce: 0.06,
};

/*
 * Opening is a spring and closing is a tween, throughout. Opening is caused by a hand and should
 * settle; closing is the system tidying up, and a surface that springs shut overshoots into
 * nothing and reads as a flinch.
 */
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
/*
 * Closing is a tween, because a surface that springs shut overshoots into nothing and reads as a
 * flinch. It is not as short as it was: 0.18 against a 0.42 entrance is under half the weight,
 * and a toast that arrives unhurried and then vanishes reads as a glitch rather than as leaving.
 */
export const leave: Tween = { duration: 0.3 };

/* A chart may never overshoot, so a fill is a tween. Dialled in by feel at 1000ms: the complaint
   at 950 was not the duration but the tail of a hard ease-out, which is why the curve is
   ease-in-out rather than faster. */
export const fill = {
  duration: 1,
  ease: [0.42, 0.04, 0.24, 1],
} as const;

/* Long lists stop feeling like a queue. Capped by the caller at about a dozen. */
export const stagger = 0.028;

export const springs = {
  grab,
  release,
  collapse,
  popover,
  dismiss,
  reorder,
  rise,
  leave,
  fill,
} as const;

/* The CSS half. No stylesheet writes its own milliseconds. */
export const motionCss = {
  'motion-fast': '160ms',
  'motion-ease': 'cubic-bezier(.2,0,0,1)',
  /* The pair, for the transition lists that name three properties and would not otherwise fit. */
  'motion-state': 'var(--motion-fast) var(--motion-ease)',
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
} as const;
