import {
  fill as FILL,
  grab as GRAB,
  type MotionSpec,
  release as RELEASE,
  reorder as REORDER,
  stagger as STAGGER,
  state as STATE,
} from '@linteljs/design-tokens';
import { animate } from 'motion';

type Running = ReturnType<typeof animate>;

export interface Travel {
  readonly reference: string;
  readonly attribute: string;
  readonly open: boolean;
  // What the attribute reads at each end. Presence by default, because a kit-drawn part keys off
  // presence; a machine-drawn one keys off a value, as Zag's `data-state` does.
  readonly on?: string | undefined;
  readonly off?: string | undefined;
  readonly spring?: MotionSpec | undefined;
  readonly delay?: number | undefined;
}

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const NUMBER = /^-?(?:\d+(?:\.\d+)?|\.\d+)[a-z%]*$/;
const FIGURE = /^[-\d.]+/;

// Size only. The fill alpha rides `data-dragging`, so the thumb is right with no script.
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

const positions = new WeakMap<HTMLElement, Map<Element, number>>();
const travelling = new WeakMap<HTMLElement, Running>();

export const prefersReducedMotion = (): boolean => {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia(REDUCED_MOTION_QUERY).matches;
};

// `offsetTop`, not a rect: a rect includes transforms, so mid-flight it records the paint.
export const recordRows = (container: HTMLElement | null): void => {
  if (container === null) {
    return;
  }

  const before = new Map<Element, number>();

  for (const child of container.querySelectorAll<HTMLElement>(':scope > *')) {
    before.set(child, child.offsetTop);
  }

  positions.set(container, before);
};

// Motion's `layout` prop is React-only; every adapter uses this instead.
export const flipRows = (container: HTMLElement | null): void => {
  if (container === null || prefersReducedMotion()) {
    return;
  }

  const before = positions.get(container);

  if (before === undefined) {
    recordRows(container);

    return;
  }

  for (const child of container.querySelectorAll<HTMLElement>(':scope > *')) {
    const was = before.get(child);
    const dy = was === undefined ? 0 : was - child.offsetTop;

    if (dy !== 0) {
      // `y`, not `transform`: Motion composes that string itself and the raw write loses.
      animate(child, { y: [dy, 0] }, REORDER);
    }
  }

  recordRows(container);
};

// Past about a dozen the last bar waits on nothing the reader is still watching.
const MAX_STAGGERED = 12;
const MS_PER_SECOND = 1000;
const EMPTY_BAR: Keyframe[] = [
  {
    transform: 'scaleX(0)',
    offset: 0,
  },
];

export const fillBars = (list: HTMLElement | null): void => {
  if (list === null || prefersReducedMotion()) {
    return;
  }

  const bars = list.querySelectorAll<HTMLElement>('[data-part="fill"]');

  bars
    .forEach((bar, index) => {
      // No last frame: the bar ends wherever the stylesheet puts it, and nothing is left inline.
      bar.animate(EMPTY_BAR, {
        duration: FILL.duration * MS_PER_SECOND,
        easing: `cubic-bezier(${FILL.ease.join(', ')})`,
        delay: Math.min(index, MAX_STAGGERED) * STAGGER * MS_PER_SECOND,
        fill: 'backwards',
      });
    });
};

const release = async (element: HTMLElement, property: string, anim: Running): Promise<void> => {
  await anim.finished;

  element.style.removeProperty(property);
};

// Both ends come off the stylesheet by flipping the attribute: React has already applied the new
// state, so the element reports the target twice.
export const travel = (element: HTMLElement | null | undefined, {
  reference,
  attribute,
  open,
  on = '',
  off,
  spring = STATE,
  delay = 0,
}: Travel): void => {
  if (element === null || element === undefined) {
    return;
  }

  // StyleX hands back `var(--name)`, and both getComputedStyle and animate want the bare name.
  const property = reference.replace(/^var\(|\)$/g, '');

  const read = (): string => {
    return getComputedStyle(element)
      .getPropertyValue(property)
      .trim();
  };

  const wear = (state: boolean): void => {
    const value = state ? on : off;

    if (value === undefined) {
      element.removeAttribute(attribute);
    }
    else {
      element.setAttribute(attribute, value);
    }
  };

  // Two at once write the same length by turns.
  travelling
    .get(element)
    ?.stop();

  element.style.removeProperty(property);
  wear(!open);

  const from = read();

  wear(open);

  const to = read();

  const measurable = NUMBER.test(from) && NUMBER.test(to);

  if (!measurable || from === to || prefersReducedMotion()) {
    return;
  }

  const start = Number.parseFloat(from);
  const landing = Number.parseFloat(to);
  const unit = from.replace(FIGURE, '');

  // Pinned before the animation exists. Motion's first onUpdate is a frame away, and for that
  // frame the property is unset, so the element paints where it is going rather than where it is.
  element.style.setProperty(property, from);

  // Handing the custom property to `animate` creates no animation at all.
  const anim = animate(start, landing, {
    ...spring,
    delay,
    onUpdate: (value: number) => {
      element.style.setProperty(property, `${String(value)}${unit}`);
    },
  });

  travelling.set(element, anim);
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

  bars
    .forEach((bar) => {
      void animate(bar, held ? BAR_HELD : BAR_REST, spec);
    });
};
