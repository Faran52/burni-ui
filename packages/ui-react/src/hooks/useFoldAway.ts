import { prefersReducedMotion } from '@burni-ui/design';
import { TOGGLE_CLOCK } from '@utils/animationUtils.ts';
import { noop } from 'es-toolkit';
import {
  useCallback,
  useState,
} from 'react';

interface Leaving {
  readonly onGone: () => void;
}

export interface FoldAway {
  readonly ref: (element: HTMLElement) => () => void;
  readonly foldAway: (onGone: () => void) => void;
}

const CLOCK: KeyframeAnimationOptions = {
  ...TOGGLE_CLOCK,
  fill: 'forwards',
};

// What a column leaves between its items, which would otherwise close in one jump at the end.
const gapAround = ({ parentElement: holder }: HTMLElement): number => {
  if (holder === null) {
    return 0;
  }

  const { flexDirection, rowGap } = getComputedStyle(holder);

  return flexDirection === 'column' ? Number.parseFloat(rowGap) || 0 : 0;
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

// Folds its element up, then tells the caller, who takes it away. One that is kept stands up again.
export const useFoldAway = (): FoldAway => {
  const [leaving, setLeaving] = useState<Leaving | null>(null);

  const ref = useCallback((element: HTMLElement) => {
    if (leaving === null) {
      return noop;
    }

    const folding = fold(element);

    const gone = (): void => {
      leaving.onGone();
      setLeaving(null);
    };

    folding.addEventListener('finish', gone);

    return () => {
      // Cancelling does not call back a finish that is already on its way.
      folding.removeEventListener('finish', gone);
      folding.cancel();
    };
  }, [leaving]);

  const foldAway = (onGone: () => void): void => {
    if (prefersReducedMotion()) {
      onGone();

      return;
    }

    const next: Leaving = { onGone };

    setLeaving((current) => {
      return current ?? next;
    });
  };

  const away = {
    ref,
    foldAway,
  };

  return away;
};
