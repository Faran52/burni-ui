import {
  collapse as COLLAPSE,
  fill as FILL,
  grab as GRAB,
  leave as LEAVE,
  popover as POPOVER,
  release as RELEASE,
  reorder as REORDER,
  rise as RISE,
  stagger as STAGGER,
} from '@linteljs/tokens';
import { animate } from 'motion';

import type { Spring } from '@linteljs/tokens';
import type { Axis } from '@types';

type Dimension = 'width' | 'height';
type Running = ReturnType<typeof animate>;

export interface Travel {
  // The `var(--name)` StyleX hands back for the registered property being sprung.
  readonly reference: string;
  // The attribute the stylesheet keys both resting values off.
  readonly attribute: string;
  readonly open: boolean;
  readonly spring?: Spring | undefined;
  readonly delay?: number | undefined;
}

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

// Below a pixel a collapsing panel shows only line leading while the rule under it keeps drifting.
// Motion ignores restDelta alongside visualDuration, so the threshold is watched by hand.
const REST_THRESHOLD_PX = 0.5;

// A computed custom property is a number and maybe a unit: `1`, `0`, `20px`.
const NUMBER = /^(-?\d+(?:\.\d+)?|-?\.\d+)([a-z%]*)$/;

// The inset the track gives the thumb, so the first option lands at zero rather than at 2.
const PADDING_PX = 2;

/**
 * The thumb widens under the finger and springs back. Its resting width lives in the stylesheet,
 * so only the stretched one is stated here.
 * A ratio, not a width. The width is the stylesheet's and is read back from it, so resizing
 * the switch does not need this file changed too.
 */
const THUMB_SQUASH = 1.22;

/*
 * macOS grows the thing under the finger and stretches it along the drag axis. It does not grow
 * upright and it does not gain a halo: a halo reads as a glow, which is a web effect rather than
 * a material. The alpha rides a custom property rather than the colour, because an inline colour
 * beats every rule and the flat tier has to be able to say the thumb is opaque.
 */
// Size only. The fill alpha rides `data-dragging` in the stylesheet, so the thumb is correct
// with no script mounted and the glass does not depend on this having run.
const LENS_REST = {
  width: '28px',
  height: '18px',
  borderRadius: '9px',
};
const LENS_HELD = {
  width: '46px',
  height: '28px',
  borderRadius: '14px',
};
const BAR_REST = { height: '6px' };
const BAR_HELD = { height: '7px' };

// Keyed per element so a second press takes the first animation over rather than racing it.
const running = new WeakMap<HTMLElement, Running>();
const positions = new WeakMap<HTMLElement, Map<Element, number>>();

// Motion drives layout through rAF, so the CSS media rule cannot reach it.
export const prefersReducedMotion = (): boolean => {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia(REDUCED_MOTION_QUERY).matches;
};

const finish = (panel: HTMLElement, open: boolean, dim: Dimension): void => {
  panel.style[dim] = open ? 'auto' : '';
  panel.style.overflow = '';
  panel.style.opacity = '';
  panel.hidden = !open;
};

const settle = (panel: HTMLElement, anim: Running, open: boolean, dim: Dimension): void => {
  if (running.get(panel) !== anim) {
    return;
  }

  running.delete(panel);
  finish(panel, open, dim);
};

const watchForRest = (panel: HTMLElement, anim: Running, dim: Dimension): void => {
  const tick = (): void => {
    if (running.get(panel) !== anim) {
      return;
    }

    if (panel.getBoundingClientRect()[dim] <= REST_THRESHOLD_PX) {
      anim.stop();
      settle(panel, anim, false, dim);

      return;
    }

    requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
};

const settleWhenDone = async (
  panel: HTMLElement,
  anim: Running,
  open: boolean,
  dim: Dimension,
): Promise<void> => {
  try {
    await anim.finished;
  }
  catch {
    return; // stopped, and the winner settles it
  }

  settle(panel, anim, open, dim);
};

// Height cannot animate to auto, so the panel is measured, pinned, sprung, then handed back to
// auto: left at a fixed height it clips the moment its content changes.
export const collapse = (panel: HTMLElement, open: boolean, axis: Axis = 'block'): void => {
  running.get(panel)?.stop();

  const dim: Dimension = axis === 'inline' ? 'width' : 'height';
  const from = panel.getBoundingClientRect()[dim];

  panel.hidden = false;
  panel.style.overflow = 'hidden';
  panel.style[dim] = 'auto';

  const to = open ? panel.getBoundingClientRect()[dim] : 0;

  panel.style[dim] = `${String(from)}px`;

  if (prefersReducedMotion()) {
    finish(panel, open, dim);

    return;
  }

  const anim = animate(panel, {
    [dim]: `${String(to)}px`,
    opacity: open ? 1 : 0,
  }, COLLAPSE);

  running.set(panel, anim);

  if (!open) {
    watchForRest(panel, anim, dim);
  }

  void settleWhenDone(panel, anim, open, dim);
};

const record = (container: HTMLElement): void => {
  const before = new Map<Element, number>();

  for (const child of container.children) {
    before.set(child, child.getBoundingClientRect().top);
  }

  positions.set(container, before);
};

// FLIP, and the hand-written replacement for Motion's React-only layout prop: every adapter uses
// this unchanged. Transform only, so reordering a hundred rows stays a compositor job.
export const flipRows = (container: HTMLElement | null): void => {
  if (container === null) {
    return;
  }

  if (prefersReducedMotion()) {
    return;
  }

  const before = positions.get(container);

  if (before === undefined) {
    record(container);

    return;
  }

  for (const child of container.children) {
    const was = before.get(child);
    const dy = was === undefined ? 0 : was - child.getBoundingClientRect().top;

    if (dy !== 0) {
      animate(
        child as HTMLElement,
        { transform: [`translateY(${String(dy)}px)`, 'translateY(0px)'] },
        REORDER,
      );
    }
  }

  record(container);
};

// Long lists stop feeling like a queue. Capped at about a dozen, past which the last bar is
// waiting on nothing the reader is still watching.
const MAX_STAGGERED = 12;

// The bar is already at its real width when this runs: it animates in from zero and hands the
// value straight back, so a skipped animation leaves the chart correct rather than empty.
export const fillBars = (list: HTMLElement): void => {
  if (prefersReducedMotion()) {
    return;
  }

  const bars = list.querySelectorAll<HTMLElement>('.lnt-bar__fill');

  bars.forEach((bar, index) => {
    const to = bar.style.transform;

    animate(bar, { transform: ['scaleX(0)', to] }, {
      ...FILL,
      delay: Math.min(index, MAX_STAGGERED) * STAGGER,
    });
  });
};

// One element that moves, not three that cross-fade. The width is measured rather than declared
// because the options are sized by their own labels.
export const slideThumb = (group: HTMLElement, value: string): void => {
  const thumb = group.querySelector<HTMLElement>('.lnt-segmented__thumb');
  const option = group.querySelector<HTMLElement>(`[data-value="${value}"]`);

  if (thumb === null || option === null) {
    return;
  }

  const x = option.offsetLeft - PADDING_PX;
  const was = thumb.style.transform;

  /**
   * Put it where it belongs first, then spring it in from where it was. Left to the animation
   * alone the thumb sits under the first option until something runs, which is wrong on a
   * server, wrong with reduced motion, and wrong for the frame before the spring starts.
   */
  thumb.style.width = `${String(option.offsetWidth)}px`;
  thumb.style.transform = `translateX(${String(x)}px)`;

  if (was === '' || prefersReducedMotion()) {
    return;
  }

  void animate(thumb, { transform: [was, `translateX(${String(x)}px)`] }, POPOVER);
};

export const squashThumb = (track: HTMLElement | null, pressed: boolean): void => {
  const thumb = track?.querySelector<HTMLElement>('.lnt-switch__thumb');

  if (thumb === undefined || thumb === null || prefersReducedMotion()) {
    return;
  }

  /*
   * The rest width is whatever the stylesheet says, read by clearing the inline one the last
   * animation left and asking for the computed value. It used to be a constant here, and when
   * the switch was resized the release animated to the old number instead of back: the thumb
   * ended a press wider than it started and stayed there.
   */
  const current = getComputedStyle(thumb).width;

  thumb.style.removeProperty('width');

  const rest = Number.parseFloat(getComputedStyle(thumb).width);

  thumb.style.width = current;

  const target = pressed ? rest * THUMB_SQUASH : rest;

  void animate(thumb, { width: `${String(target)}px` }, pressed ? GRAB : RELEASE);
};

/**
 * Ask CSS for both ends, then travel between them.
 *
 * React has already applied the new state by the time an effect runs, so reading the element
 * gives the target twice and there is nothing left to animate. Both ends are measured instead:
 * the attribute is flipped back to read where the element was, forward to read where it is going,
 * and the start pinned inline for the spring to leave from. The numbers stay in the stylesheet,
 * which is the point. CSS owns every resting state and this only animates between them, so an
 * element is correct before any of this runs and after it is skipped.
 */
/**
 * Handed back to the stylesheet once it lands, so a later render is not fighting an inline value
 * that outlived the animation which wrote it. A stopped animation rejects, and the winner clears
 * the property itself, so there is nothing to do on that path.
 */
const release = async (element: HTMLElement, property: string, anim: Running): Promise<void> => {
  try {
    await anim.finished;
  }
  catch {
    return;
  }

  element.style.removeProperty(property);
};

export const travel = (element: HTMLElement, {
  reference,
  attribute,
  open,
  spring = RELEASE,
  delay = 0,
}: Travel): void => {
  // StyleX hands back `var(--name)`, and both getComputedStyle and animate want the bare name.
  const property = reference.replace(/^var\(|\)$/g, '');
  const read = (): string => {
    return getComputedStyle(element).getPropertyValue(property).trim();
  };

  element.style.removeProperty(property);
  element.toggleAttribute(attribute, !open);

  const from = read();

  element.toggleAttribute(attribute, open);

  const to = read();

  const start = NUMBER.exec(from);
  const finish = NUMBER.exec(to);

  if (start === null || finish === null || from === to || prefersReducedMotion()) {
    return;
  }

  /*
   * The number is sprung and the property written on each frame, rather than handing the property
   * to `animate` directly. That looks like it works and does nothing at all: no animation is
   * created, and the pinned start value is left behind, so the element sits at the end it came
   * from instead of the one it was going to.
   */
  const unit = start[2] ?? '';
  const anim = animate(Number(start[1]), Number(finish[1]), {
    ...spring,
    delay,
    onUpdate: (value: number) => {
      element.style.setProperty(property, `${String(value)}${unit}`);
    },
  });

  void release(element, property, anim);
};

// The rail and the fill move together because they are two halves of one bar.
export const morphThumb = (control: HTMLElement | null, held: boolean): void => {
  if (control === null || prefersReducedMotion()) {
    return;
  }

  const thumb = control.querySelector<HTMLElement>('.lnt-slider__thumb');
  const bars = control.querySelectorAll<HTMLElement>('.lnt-slider__rail, .lnt-slider__fill');
  const spec = held ? GRAB : RELEASE;

  if (thumb !== null) {
    void animate(thumb, held ? LENS_HELD : LENS_REST, spec);
  }

  bars.forEach((bar) => {
    void animate(bar, held ? BAR_HELD : BAR_REST, spec);
  });
};

/**
 * A panel arriving.
 *
 * It is already mounted, already positioned and already visible when this runs, so it only ever
 * animates the reveal: skip it and the panel is simply there, which is what it should be with no
 * script and under reduced motion.
 *
 * Opening is a spring because a hand caused it and it should settle. Closing is not animated
 * here at all: the machine writes `hidden` the moment it closes, and `display: none` takes the
 * element out before any exit could run. That needs presence tracking, not a longer duration.
 */

/**
 * A toast arriving and leaving.
 *
 * The most-watched motion in the kit, so it gets the longest spring, and it leaves on a tween:
 * a surface that springs shut overshoots into nothing and reads as a flinch. `fromEdge` is the
 * distance and the sign, so the same call serves a stack at the top and one at the bottom.
 *
 * Returns how long the exit takes, because the caller has to keep the toast mounted for it and
 * awaiting the animation is not an option: `.finished` never resolves for a transform.
 */
export const toastIn = (row: HTMLElement | null, fromEdge: number): void => {
  if (row === null || prefersReducedMotion()) {
    return;
  }

  void animate(row, {
    opacity: [0, 1],
    y: [fromEdge, 0],
    scale: [0.96, 1],
  }, RISE);
};

export const toastOut = (row: HTMLElement | null, fromEdge: number): number => {
  if (row === null || prefersReducedMotion()) {
    return 0;
  }

  void animate(row, {
    opacity: 0,
    y: fromEdge,
    scale: 0.97,
  }, LEAVE);

  return LEAVE.duration * 1000;
};
