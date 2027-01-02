import { prefersReducedMotion } from '@burni-ui/design';
import { TRAVEL_CLOCK } from '@utils/animationUtils.ts';
import { noop } from 'es-toolkit';
import {
  type RefCallback,
  type RefObject,
  useCallback,
  useLayoutEffect,
  useRef,
} from 'react';

interface Seen {
  readonly card: DOMRect | undefined;
  readonly light: DOMRect | undefined;
  readonly pointing: boolean;
}

export interface StepPlace {
  readonly card: HTMLElement | null;
  readonly stepId: string | undefined;
  // At a target, and not in the middle of the screen.
  readonly pointing: boolean;
  // The machine has measured where it goes.
  readonly placed: boolean;
}

export interface StepTravel {
  readonly scrimRef: RefCallback<HTMLDivElement>;
  readonly lightRef: RefObject<HTMLDivElement | null>;
  // Before the next step is drawn.
  readonly look: () => void;
}

const px = (value: number): string => {
  return `${String(value)}px`;
};

// The whole screen but for a round-cornered hole.
const holed = (x: number, y: number, width: number, height: number, r: number): string => {
  const across = width - (2 * r);
  const down = height - (2 * r);

  const arc = (dx: number, dy: number): readonly (number | string)[] => {
    const command = [
      'a',
      r,
      r,
      0,
      0,
      1,
      dx,
      dy,
    ];

    return command;
  };

  const path = [
    'M 0 0 H',
    innerWidth,
    'V',
    innerHeight,
    'H 0 Z M',
    x + r,
    y,
    'h',
    across,
    ...arc(r, r),
    'v',
    down,
    ...arc(-r, r),
    'h',
    -across,
    ...arc(-r, -r),
    'v',
    -down,
    ...arc(r, -r),
    'Z',
  ].join(' ');

  return `path(evenodd, "${path}")`;
};

// What the machine cannot glide: a card between a target and the middle, and its height.
export const useStepTravel = (place: StepPlace, radius: number): StepTravel => {
  const {
    card,
    stepId,
    pointing,
    placed,
  } = place;
  const lightRef = useRef<HTMLDivElement>(null);
  const seenRef = useRef<Seen>(null);

  useLayoutEffect(() => {
    const { current: seen } = seenRef;

    if (!card || !seen?.card?.width) {
      return undefined;
    }

    const next = card.getBoundingClientRect();
    const glides = seen.pointing && pointing;
    const x = glides ? 0 : seen.card.left - next.left;
    const y = glides ? 0 : seen.card.top - next.top;
    const height = px(card.offsetHeight);

    // The margin makes up the height, so the machine measures one size all the way.
    const travel = card.animate([
      {
        height: px(seen.card.height),
        marginBottom: px(card.offsetHeight - seen.card.height),
        translate: `${px(x)} ${px(y)}`,
      },
      {
        height,
        marginBottom: '0px',
        translate: '0px 0px',
      },
    ], TRAVEL_CLOCK);

    return () => {
      travel.cancel();
    };
  }, [
    card,
    stepId,
    pointing,
    placed,
  ]);

  const scrimRef = useCallback((scrim: HTMLDivElement) => {
    const light = seenRef.current?.light;

    if (light && !pointing) {
      const {
        left,
        top,
        width,
        height,
      } = light;
      const open = holed(left, top, width, height, radius);
      const shut = holed(left + (width / 2), top + (height / 2), 0, 0, 0);

      scrim.animate({ clipPath: [open, shut] }, TRAVEL_CLOCK);
    }

    return noop;
  }, [pointing, radius]);

  const travel: StepTravel = {
    scrimRef,
    lightRef,
    look: () => {
      seenRef.current = prefersReducedMotion()
        ? null
        : {
            card: card?.getBoundingClientRect(),
            light: lightRef.current?.getBoundingClientRect(),
            pointing,
          };
    },
  };

  return travel;
};
