import {
  ARRIVING_OPACITY,
  LEAVING_CLOCK,
  TRAVEL_CLOCK,
} from '@utils/animationUtils.ts';
import { noop } from 'es-toolkit';
import {
  type RefCallback,
  useCallback,
  useRef,
  useState,
} from 'react';

import { useReducedMotion } from './useReducedMotion.ts';

interface Trade {
  readonly title: string;
  readonly last: string | null;
}

export interface TitleTrade {
  // The title on its way out.
  readonly last: string | null;
  // Around both, and as wide as the one that is shown.
  readonly holderRef: RefCallback<HTMLElement>;
  readonly titleRef: RefCallback<HTMLElement>;
  readonly lastRef: RefCallback<HTMLElement>;
}

// Fades one title into the next, and what stands beside it moves along with its width.
export const useTitleTrade = (title: string, still: boolean): TitleTrade => {
  const reduced = useReducedMotion();
  const [trade, setTrade] = useState<Trade>({
    title,
    last: null,
  });
  const seenRef = useRef({
    // Of the holder, which may be on its way to the width of its title.
    width: 0,
    titleWidth: 0,
    opacity: 1,
  });

  if (title !== trade.title) {
    setTrade({
      title,
      last: still || reduced ? null : trade.title,
    });
  }

  const holderRef = useCallback((holder: HTMLElement) => {
    const { current: seen } = seenRef;

    if (trade.last === null) {
      seen.width = seen.titleWidth;

      return noop;
    }

    holder.animate({
      width: [`${String(seen.width)}px`, `${String(seen.titleWidth)}px`],
    }, TRAVEL_CLOCK);

    return () => {
      seen.width = holder.offsetWidth;
    };
  }, [trade]);

  const titleRef = useCallback((name: HTMLElement) => {
    seenRef.current.titleWidth = name.offsetWidth;

    if (trade.last !== null) {
      name.animate({ opacity: ARRIVING_OPACITY }, TRAVEL_CLOCK);
    }

    return () => {
      seenRef.current.opacity = Number(getComputedStyle(name).opacity);
    };
  }, [trade]);

  const lastRef = useCallback((name: HTMLElement) => {
    const leaving = name.animate({
      opacity: [
        seenRef.current.opacity,
        0,
        0,
      ],
    }, LEAVING_CLOCK);

    const gone = (): void => {
      setTrade({
        title: trade.title,
        last: null,
      });
    };

    leaving.addEventListener('finish', gone);

    return () => {
      leaving.removeEventListener('finish', gone);
    };
  }, [trade]);

  const titleTrade: TitleTrade = {
    last: trade.last,
    holderRef,
    titleRef,
    lastRef,
  };

  return titleTrade;
};
