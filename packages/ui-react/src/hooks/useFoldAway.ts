import { prefersReducedMotion } from '@burni-ui/design';
import { motionCss, toggle as TOGGLE } from '@burni-ui/tokens';
import { compact, sum } from 'es-toolkit';
import {
  useCallback,
  useLayoutEffect,
  useReducer,
  useRef,
} from 'react';

type FoldAway = (element: HTMLElement, onGone: () => void) => void;

const MS_PER_SECOND = 1000;
const CLOCK: KeyframeAnimationOptions = {
  duration: TOGGLE.duration * MS_PER_SECOND,
  easing: motionCss['motion-pop-ease'],
  fill: 'forwards',
};

const next = (round: number): number => {
  return round + 1;
};

// What a column leaves between its items, which would otherwise close in one jump at the end.
const gapAround = (element: HTMLElement): number => {
  const gaps = compact([element.parentElement])
    .map((parent) => {
      const { flexDirection, rowGap } = getComputedStyle(parent);

      return flexDirection === 'column' ? Number.parseFloat(rowGap) || 0 : 0;
    });

  return sum(gaps);
};

const fold = (element: HTMLElement): Animation => {
  const { offsetHeight } = element;
  const gap = gapAround(element);
  const keyframes: PropertyIndexedKeyframes = {
    height: [`${String(offsetHeight)}px`, '0px'],
    minHeight: ['0px', '0px'],
    paddingBlock: [getComputedStyle(element).paddingBlock, '0px'],
    marginBlockEnd: ['0px', `${String(-gap)}px`],
    opacity: [
      1,
      0,
      0,
    ],
    overflow: ['clip', 'clip'],
  };

  return element.animate(keyframes, CLOCK);
};

// Folds an element up, then tells the caller, who takes it away.
export const useFoldAway = (): FoldAway => {
  const foldingRef = useRef<Animation>(null);
  const [round, finishRound] = useReducer(next, 0);

  // Drawn with whatever the caller did: an element that was kept stands up again.
  useLayoutEffect(() => {
    foldingRef.current?.cancel();
    foldingRef.current = null;
  }, [round]);

  return useCallback((element, onGone) => {
    if (foldingRef.current !== null) {
      return;
    }

    if (prefersReducedMotion()) {
      onGone();

      return;
    }

    const folding = fold(element);

    foldingRef.current = folding;

    folding
      .addEventListener('finish', () => {
        // The page may have taken it away already.
        if (element.isConnected) {
          onGone();
          finishRound();
        }
      });
  }, []);
};
