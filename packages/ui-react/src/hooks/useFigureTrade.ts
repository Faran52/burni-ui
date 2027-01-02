import { TOGGLE_CLOCK } from '@utils/animationUtils.ts';
import {
  type RefObject,
  useLayoutEffect,
  useRef,
} from 'react';

import { useReducedMotion } from './useReducedMotion.ts';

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
      ref.current?.animate(LAST_FIGURE, TOGGLE_CLOCK);
    }

    seenRef.current = figure;
  }, [figure, reduced]);

  return ref;
};
