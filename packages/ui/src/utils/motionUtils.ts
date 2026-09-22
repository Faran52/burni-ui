import {
  collapse as COLLAPSE,
  fill as FILL,
  grab as GRAB,
  leave as LEAVE,
  release as RELEASE,
  reorder as REORDER,
  rise as RISE,
  stagger as STAGGER,
} from '@linteljs/tokens';
import { animate, frame } from 'motion';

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

/**
 * macOS grows the thing under the finger and stretches it along the drag axis.
 * Size only. The fill alpha rides `data-dragging` in the stylesheet, so the thumb is correct
 * with no script mounted and the glass does not depend on this having run.
 */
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

/*
 * The handback runs after Motion's render step. Stopping an animation samples the value it was cut
 * off at and writes it inline on purpose, so it survives the cancel, and that write is scheduled
 * rather than immediate: clearing the properties synchronously loses to it every time.
 */
const settle = (panel: HTMLElement, anim: Running, open: boolean, dim: Dimension): void => {
  if (running.get(panel) !== anim) {
    return;
  }

  frame.postRender(() => {
    if (running.get(panel) !== anim) {
      return;
    }

    running.delete(panel);
    finish(panel, open, dim);
  });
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
  const interrupted = running.get(panel);

  interrupted?.stop();

  const dim: Dimension = axis === 'inline' ? 'width' : 'height';
  /**
   * An opening panel starts at nothing unless it is catching one that was already leaving, and
   * measuring for that start is what does not work: the markup carries the resting state, so by the
   * time an effect runs the panel is already at the height it is supposed to arrive at.
   */
  const from = open && interrupted === undefined
    ? 0
    : panel.getBoundingClientRect()[dim];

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

// `offsetTop`, not a bounding rect: a rect includes transforms, so mid-flight it records where
// a row is being painted rather than where it belongs.
const record = (container: HTMLElement): void => {
  const before = new Map<Element, number>();

  for (const child of container.children) {
    before.set(child, (child as HTMLElement).offsetTop);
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
    const dy = was === undefined ? 0 : was - (child as HTMLElement).offsetTop;

    if (dy !== 0) {
      // `y`, not `transform`: Motion composes its own transform string every frame out of x/y,
      // so writing the raw property is a second writer on one style and it loses.
      animate(child as HTMLElement, { y: [dy, 0] }, REORDER);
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

  const bars = list.querySelectorAll<HTMLElement>('[data-part="fill"]');

  bars.forEach((bar, index) => {
    const to = bar.style.transform;

    animate(bar, { transform: ['scaleX(0)', to] }, {
      ...FILL,
      delay: Math.min(index, MAX_STAGGERED) * STAGGER,
    });
  });
};

const release = async (element: HTMLElement, property: string, anim: Running): Promise<void> => {
  try {
    await anim.finished;
  }
  catch {
    return;
  }

  element.style.removeProperty(property);
};

// Both ends are read off the stylesheet by flipping the attribute, because React has already
// applied the new state by the time an effect runs and the element reports the target twice.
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
  const landing = NUMBER.exec(to);

  if (start === null || landing === null || from === to || prefersReducedMotion()) {
    return;
  }

  // The number is sprung and written per frame: handing the custom property to `animate` creates
  // no animation at all and leaves the pinned start value behind.
  const unit = start[2] ?? '';
  const anim = animate(Number(start[1]), Number(landing[1]), {
    ...spring,
    delay,
    onUpdate: (value: number) => {
      element.style.setProperty(property, `${String(value)}${unit}`);
    },
  });

  void release(element, property, anim);
};

export const morphThumb = (control: HTMLElement | null, held: boolean): void => {
  if (control === null || prefersReducedMotion()) {
    return;
  }

  const thumb = control.querySelector<HTMLElement>('[data-part="thumb"]');
  const bars = control.querySelectorAll<HTMLElement>('[data-part="track"], [data-part="range"]');
  const spec = held ? GRAB : RELEASE;

  if (thumb !== null) {
    void animate(thumb, held ? LENS_HELD : LENS_REST, spec);
  }

  bars.forEach((bar) => {
    void animate(bar, held ? BAR_HELD : BAR_REST, spec);
  });
};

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
