import { motionCss, toggle as TOGGLE } from '@burni-ui/tokens';
import {
  type RefObject,
  useLayoutEffect,
  useRef,
} from 'react';

import { useReducedMotion } from './useReducedMotion.ts';

const MS_PER_SECOND = 1000;
const CLOCK: KeyframeAnimationOptions = {
  duration: TOGGLE.duration * MS_PER_SECOND,
  easing: motionCss['motion-pop-ease'],
};
const LAST_FIGURE: Keyframe[] = [{
  opacity: 0,
  translate: '0 4px',
  offset: 0,
}];

// Brings a figure in where another stood. The first one is simply there.
export const useFigureTrade = <Holder extends HTMLElement>(figure: string): RefObject<Holder | null> => {
  const ref = useRef<Holder>(null);
  const seenRef = useRef(figure);
  const reduced = useReducedMotion();

  useLayoutEffect(() => {
    if (seenRef.current !== figure && !reduced) {
      ref.current?.animate(LAST_FIGURE, CLOCK);
    }

    seenRef.current = figure;
  }, [figure, reduced]);

  return ref;
};
