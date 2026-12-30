import { prefersReducedMotion } from '@burni-ui/design';
import {
  motionCss,
  rise as RISE,
  toggle as TOGGLE,
} from '@burni-ui/tokens';
import {
  type RefObject,
  useLayoutEffect,
  useRef,
} from 'react';

interface Seen {
  readonly place: DOMRect | undefined;
  // How much of the body there was to see.
  readonly shown: number;
}

export interface StageTravel {
  readonly bodyRef: RefObject<HTMLDivElement | null>;
  readonly controlsRef: RefObject<HTMLDivElement | null>;
  // Before the new stage is drawn.
  readonly look: () => void;
}

const MS_PER_SECOND = 1000;
const TRAVEL: KeyframeAnimationOptions = {
  duration: RISE.visualDuration * MS_PER_SECOND,
  easing: motionCss['motion-toggle-ease'],
};
const FADE: KeyframeAnimationOptions = {
  duration: TOGGLE.duration * MS_PER_SECOND,
  easing: motionCss['motion-toggle-ease'],
};

const UNSEEN: Seen = {
  place: undefined,
  shown: 0,
};

const shownOf = (body: HTMLElement | null): number => {
  return body?.checkVisibility() === true ? Number(getComputedStyle(body).opacity) : 0;
};

const px = (value: number): string => {
  return `${String(value)}px`;
};

// A panel that takes another size and place at once, eased there from where it was last seen.
export const useStageTravel = (stage: string, panel: HTMLElement | null): StageTravel => {
  const bodyRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const seenRef = useRef(UNSEEN);
  const runningRef = useRef<readonly Animation[]>([]);

  useLayoutEffect(() => {
    const { current: { place, shown } } = seenRef;
    const { current: body } = bodyRef;

    seenRef.current = UNSEEN;

    runningRef.current
      .forEach((animation) => {
        animation.cancel();
      });

    const next = panel?.getBoundingClientRect();

    // A panel that has closed goes back to its first stage out of sight, where it has no width.
    if (!place || !panel || !body || !next?.width) {
      return;
    }

    // No last frame, so a hand that takes hold on the way is followed.
    const travel = panel.animate([{
      width: px(place.width),
      height: px(place.height),
      translate: `${px(place.left - next.left)} ${px(place.top - next.top)}`,
      offset: 0,
    }], TRAVEL);
    const fade = body.animate([
      {
        opacity: shown,
        display: 'block',
        overflow: 'hidden',
        offset: 0,
      },
      {
        opacity: body.hidden ? 0 : 1,
        display: 'block',
        overflow: 'hidden',
      },
    ], FADE);

    controlsRef.current?.animate([{
      opacity: 0,
      offset: 0,
    }], FADE);

    runningRef.current = [travel, fade];
  }, [stage, panel]);

  const travel: StageTravel = {
    bodyRef,
    controlsRef,
    look: () => {
      if (!prefersReducedMotion()) {
        seenRef.current = {
          place: panel?.getBoundingClientRect(),
          shown: shownOf(bodyRef.current),
        };
      }
    },
  };

  return travel;
};
