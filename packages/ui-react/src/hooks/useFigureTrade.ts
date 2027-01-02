import { TOGGLE_CLOCK } from '@utils/animationUtils.ts';
import {
  type RefCallback,
  useCallback,
  useRef,
} from 'react';

import { useReducedMotion } from './useReducedMotion.ts';

const LAST_FIGURE: Keyframe[] = [{
  opacity: 0,
  translate: '0 4px',
  offset: 0,
}];

// Brings a figure in where another stood. The first one is simply there.
export const useFigureTrade = (figure: string): RefCallback<HTMLElement> => {
  const seenRef = useRef(figure);
  const reduced = useReducedMotion();

  return useCallback((holder: HTMLElement) => {
    if (seenRef.current !== figure && !reduced) {
      holder.animate(LAST_FIGURE, TOGGLE_CLOCK);
    }

    return () => {
      seenRef.current = figure;
    };
  }, [figure, reduced]);
};
