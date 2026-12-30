import { prefersReducedMotion } from '@burni-ui/design';
import { motionCss, rise as RISE } from '@burni-ui/tokens';
import {
  type RefObject,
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
  readonly scrimRef: RefObject<HTMLDivElement | null>;
  readonly lightRef: RefObject<HTMLDivElement | null>;
  // Before the next step is drawn.
  readonly look: () => void;
}

const MS_PER_SECOND = 1000;
const CLOCK: KeyframeAnimationOptions = {
  duration: RISE.visualDuration * MS_PER_SECOND,
  easing: motionCss['motion-toggle-ease'],
};
const UNSEEN: Seen = {
  card: undefined,
  light: undefined,
  pointing: false,
};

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
  const scrimRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const seenRef = useRef(UNSEEN);

  useLayoutEffect(() => {
    const { current: seen } = seenRef;

    if (!card || !seen.card?.width) {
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
    ], CLOCK);

    if (seen.light && !pointing) {
      const {
        left,
        top,
        width,
        height: tall,
      } = seen.light;
      const open = holed(left, top, width, tall, radius);
      const shut = holed(left + (width / 2), top + (tall / 2), 0, 0, 0);

      scrimRef.current?.animate({ clipPath: [open, shut] }, CLOCK);
    }

    return () => {
      travel.cancel();
    };
  }, [
    card,
    stepId,
    pointing,
    placed,
    radius,
  ]);

  const travel: StepTravel = {
    scrimRef,
    lightRef,
    look: () => {
      seenRef.current = prefersReducedMotion()
        ? UNSEEN
        : {
            card: card?.getBoundingClientRect(),
            light: lightRef.current?.getBoundingClientRect(),
            pointing,
          };
    },
  };

  return travel;
};
