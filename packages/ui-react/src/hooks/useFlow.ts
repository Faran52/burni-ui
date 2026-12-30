import { prefersReducedMotion } from '@burni-ui/design';
import {
  dismiss as DISMISS,
  motionCss,
  toggle as TOGGLE,
} from '@burni-ui/tokens';
import { compact } from 'es-toolkit';
import {
  type RefObject,
  useLayoutEffect,
  useRef,
} from 'react';

interface Place {
  readonly left: number;
  readonly top: number;
  readonly width: number;
}

type Places = ReadonlyMap<HTMLElement, Place>;

const MS_PER_SECOND = 1000;
const ITEM = '[data-part="item"]';
const ARRIVE: PropertyIndexedKeyframes = {
  opacity: [0, 1],
  scale: ['.96', '1'],
};
const LEAVE: PropertyIndexedKeyframes = {
  opacity: [1, 0],
  scale: ['1', '.96'],
};
const CLOCK: KeyframeAnimationOptions = {
  duration: TOGGLE.duration * MS_PER_SECOND,
  easing: motionCss['motion-pop-ease'],
};
const AWAY: KeyframeAnimationOptions = {
  duration: DISMISS.duration * MS_PER_SECOND,
  easing: motionCss['motion-ease'],
  fill: 'forwards',
};

const px = (length: number): string => {
  return `${String(length)}px`;
};

const placesIn = (list: HTMLElement): Places => {
  const items = Array.from(list.querySelectorAll<HTMLElement>(ITEM));

  const places = items
    .map((item) => {
      const place: Place = {
        left: item.offsetLeft,
        top: item.offsetTop,
        width: item.offsetWidth,
      };
      const entry: readonly [HTMLElement, Place] = [item, place];

      return entry;
    });

  return new Map(places);
};

const settle = (item: HTMLElement): void => {
  item.animate(ARRIVE, CLOCK);
};

const glide = (item: HTMLElement, from: Place, to: Place): void => {
  const x = from.left - to.left;
  const y = from.top - to.top;

  // To another row and along it: it would cross the others on its way.
  if (x !== 0 && y !== 0) {
    settle(item);
  }
  else if (x !== y) {
    // Added to a glide still under way, so neither starts over.
    item.animate({ translate: [`${px(x)} ${px(y)}`, '0px 0px'] }, {
      ...CLOCK,
      composite: 'add',
    });
  }
};

// A picture of what was taken out, which nobody can reach, until it has faded.
const fade = (list: HTMLElement, item: HTMLElement, place: Place): void => {
  const ghost = list.ownerDocument.importNode(item, true);

  [ghost, ...ghost.querySelectorAll('*')]
    .forEach((element) => {
      element.removeAttribute('id');
      element.removeAttribute('data-part');
    });

  Object.assign(ghost.style, {
    position: 'absolute',
    left: px(place.left),
    top: px(place.top),
    width: px(place.width),
    pointerEvents: 'none',
  });

  ghost.inert = true;
  ghost.ariaHidden = 'true';
  list.append(ghost);

  ghost
    .animate(LEAVE, AWAY)
    .addEventListener('finish', () => {
      ghost.remove();
    });
};

// On the positioned box around a list of items: they settle in, fade out and close the gap.
export const useFlow = (): RefObject<HTMLDivElement | null> => {
  const listRef = useRef<HTMLDivElement>(null);
  const placesRef = useRef<Places>(null);

  // After every draw, since a tag being edited moves the ones after it too.
  useLayoutEffect(() => {
    compact([listRef.current])
      .forEach((list) => {
        const places = placesIn(list);
        const before = placesRef.current ?? places;

        placesRef.current = places;

        // One in for one out is an edit in place.
        if (before.size === places.size || prefersReducedMotion()) {
          return;
        }

        places
          .forEach((place, item) => {
            const from = before.get(item);

            if (from === undefined) {
              settle(item);
            }
            else {
              glide(item, from, place);
            }
          });

        before
          .forEach((place, item) => {
            if (!places.has(item)) {
              fade(list, item, place);
            }
          });
      });
  });

  return listRef;
};
