import { animate } from 'motion';

import { collapse as COLLAPSE, reorder as REORDER } from '@linteljs/tokens';

import type { Axis } from '@types';

type Dimension = 'width' | 'height';
type Running = ReturnType<typeof animate>;

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

// Below a pixel a collapsing panel shows only line leading while the rule under it keeps drifting.
// Motion ignores restDelta alongside visualDuration, so the threshold is watched by hand.
const REST_THRESHOLD_PX = 0.5;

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
export const flipRows = (container: HTMLElement): void => {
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
        { transform: [`translateY(${String(dy)}px)`, 'none'] },
        REORDER,
      );
    }
  }

  record(container);
};
