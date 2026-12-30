import { type MotionSpec, state as STATE } from '@burni-ui/tokens';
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

const travelling = new WeakMap<HTMLElement, Running>();

export const prefersReducedMotion = (): boolean => {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia(REDUCED_MOTION_QUERY).matches;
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
