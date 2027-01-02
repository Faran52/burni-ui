import { prefersReducedMotion } from '@burni-ui/design';
import { motionCss, toggle as TOGGLE } from '@burni-ui/tokens';
import { TRAVEL_CLOCK } from '@utils/animationUtils.ts';
import { compact } from 'es-toolkit';
import {
  type RefObject,
  useLayoutEffect,
  useRef,
} from 'react';

interface Seen {
  readonly place: DOMRect;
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

// A panel that takes another size and place at once, eased there from where it was last seen.
export const useStageTravel = (stage: string, panel: HTMLElement | null): StageTravel => {
  const bodyRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const seenRef = useRef<Seen>(null);
  const runningRef = useRef<readonly Animation[]>([]);

  useLayoutEffect(() => {
    const { current: seen } = seenRef;
    const { current: body } = bodyRef;

    seenRef.current = null;

    runningRef.current
      .forEach((animation) => {
        animation.cancel();
      });

    if (!seen || !panel || !body) {
      return;
    }

    const { place, shown } = seen;
    const next = panel.getBoundingClientRect();

    // A panel that has closed goes back to its first stage out of sight, where it has no width.
    if (next.width === 0) {
      return;
    }

    // No last frame, so a hand that takes hold on the way is followed.
    const travel = panel.animate([{
      width: px(place.width),
      height: px(place.height),
      translate: `${px(place.left - next.left)} ${px(place.top - next.top)}`,
      offset: 0,
    }], TRAVEL_CLOCK);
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

    compact([controlsRef.current])
      .forEach((controls) => {
        controls.animate([{
          opacity: 0,
          offset: 0,
        }], FADE);
      });

    runningRef.current = [travel, fade];
  }, [stage, panel]);

  const travel: StageTravel = {
    bodyRef,
    controlsRef,
    look: () => {
      const { current: body } = bodyRef;

      seenRef.current = panel && body && !prefersReducedMotion()
        ? {
            place: panel.getBoundingClientRect(),
            shown: shownOf(body),
          }
        : null;
    },
  };

  return travel;
};
