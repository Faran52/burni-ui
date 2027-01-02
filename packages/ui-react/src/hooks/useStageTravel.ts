import { prefersReducedMotion } from '@burni-ui/design';
import { motionCss, toggle as TOGGLE } from '@burni-ui/tokens';
import { TRAVEL_CLOCK } from '@utils/animationUtils.ts';
import { noop } from 'es-toolkit';
import {
  type RefCallback,
  type RefObject,
  useCallback,
  useRef,
} from 'react';

interface Seen {
  readonly place: DOMRect;
  // How much of the body there was to see.
  readonly shown: number;
}

export interface StageTravel {
  readonly bodyRef: RefCallback<HTMLDivElement>;
  readonly controlsRef: RefObject<HTMLDivElement | null>;
}

const MS_PER_SECOND = 1000;
const FADE: KeyframeAnimationOptions = {
  duration: TOGGLE.duration * MS_PER_SECOND,
  easing: motionCss['motion-toggle-ease'],
};

const shownOf = (body: HTMLElement): number => {
  return body.checkVisibility() ? Number(getComputedStyle(body).opacity) : 0;
};

const px = (value: number): string => {
  return `${String(value)}px`;
};

const travel = (
  panel: HTMLElement,
  body: HTMLElement,
  { place, shown }: Seen,
  stage: string,
): readonly Animation[] => {
  const next = panel.getBoundingClientRect();

  // A panel that has closed goes back to its first stage out of sight, where it has no width.
  if (next.width === 0) {
    return [];
  }

  // No last frame, so a hand that takes hold on the way is followed.
  const going = panel.animate([{
    width: px(place.width),
    height: px(place.height),
    translate: `${px(place.left - next.left)} ${px(place.top - next.top)}`,
    offset: 0,
  }], TRAVEL_CLOCK);
  const fading = body.animate([
    {
      opacity: shown,
      display: 'block',
      overflow: 'hidden',
      offset: 0,
    },
    {
      opacity: stage === 'minimized' ? 0 : 1,
      display: 'block',
      overflow: 'hidden',
    },
  ], FADE);

  const moving = [going, fading];

  return moving;
};

// A panel that takes another size and place at once, eased there from where it was last seen.
export const useStageTravel = (stage: string, panel: HTMLElement | null): StageTravel => {
  const controlsRef = useRef<HTMLDivElement>(null);
  const seenRef = useRef<Seen>(null);

  const bodyRef = useCallback((body: HTMLDivElement) => {
    const { current: seen } = seenRef;

    seenRef.current = null;

    // Not drawn yet, and what was seen of it is from the last time it was open.
    if (panel === null) {
      return noop;
    }

    const running = seen === null || prefersReducedMotion() ? [] : travel(panel, body, seen, stage);

    if (running.length > 0) {
      controlsRef.current?.animate([{
        opacity: 0,
        offset: 0,
      }], FADE);
    }

    // Before the new stage reaches the body, or the panel around it.
    return () => {
      seenRef.current = {
        place: panel.getBoundingClientRect(),
        shown: shownOf(body),
      };

      running
        .forEach((animation) => {
          animation.cancel();
        });
    };
  }, [panel, stage]);

  const stageTravel: StageTravel = {
    bodyRef,
    controlsRef,
  };

  return stageTravel;
};
